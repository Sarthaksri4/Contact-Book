"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refresh = refresh;
exports.logout = logout;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const client_1 = require("@prisma/client");
const jwt_1 = require("../utils/jwt");
const validation_1 = require("../utils/validation");
const prisma = new client_1.PrismaClient();
async function register(req, res) {
    try {
        const validation = validation_1.RegisterSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten(),
            });
            return;
        }
        const { email, password } = validation.data;
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            res.status(400).json({
                success: false,
                message: "User already exists. Please sign in to continue.",
            });
            return;
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            },
        });
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({
            success: false,
            message: "User registration failed. Please try again.",
        });
    }
}
async function login(req, res) {
    try {
        const validation = validation_1.LoginSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten(),
            });
            return;
        }
        const { email, password } = validation.data;
        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            res.status(401).json({
                success: false,
                message: "User is not registered. Please sign up to continue.",
            });
            return;
        }
        // Verify password
        const passwordMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!passwordMatch) {
            res.status(401).json({
                success: false,
                message: "Password is incorrect",
            });
            return;
        }
        // Generate tokens
        const accessToken = (0, jwt_1.generateAccessToken)(user.id, user.email);
        const refreshToken = (0, jwt_1.generateRefreshToken)(user.id, user.email);
        // Save refresh token to database
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
        await prisma.refreshToken.upsert({
            where: { userId: user.id },
            update: { token: refreshToken, expiresAt },
            create: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            },
        });
        // Set cookies
        const accessTokenOptions = {
            expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        };
        const refreshTokenOptions = {
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        };
        res
            .cookie("accessToken", accessToken, accessTokenOptions)
            .cookie("refreshToken", refreshToken, refreshTokenOptions)
            .status(200)
            .json({
            success: true,
            message: "User login successful",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            success: false,
            message: "Login failed. Please try again.",
        });
    }
}
async function refresh(req, res) {
    try {
        const { refreshToken } = req.body;
        const cookieRefreshToken = req.cookies.refreshToken || req.headers.authorization?.split(" ")[1];
        const token = refreshToken || cookieRefreshToken;
        if (!token) {
            res.status(401).json({
                success: false,
                message: "Refresh token not provided",
            });
            return;
        }
        // Verify refresh token
        const decoded = (0, jwt_1.verifyRefreshToken)(token);
        if (!decoded) {
            res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            });
            return;
        }
        // Check if token exists in database
        const storedToken = await prisma.refreshToken.findUnique({
            where: { userId: decoded.userId },
        });
        if (!storedToken || storedToken.token !== token) {
            res.status(401).json({
                success: false,
                message: "Invalid refresh token",
            });
            return;
        }
        // Generate new access token
        const newAccessToken = (0, jwt_1.generateAccessToken)(decoded.userId, decoded.email);
        const accessTokenOptions = {
            expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        };
        res
            .cookie("accessToken", newAccessToken, accessTokenOptions)
            .status(200)
            .json({
            success: true,
            message: "Token refreshed successfully",
            accessToken: newAccessToken,
        });
    }
    catch (error) {
        console.error("Token refresh error:", error);
        res.status(500).json({
            success: false,
            message: "Token refresh failed. Please try again.",
        });
    }
}
async function logout(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
            return;
        }
        // Delete refresh token from database
        await prisma.refreshToken.delete({
            where: { userId },
        }).catch(() => {
            // Refresh token might not exist, which is fine
        });
        res
            .clearCookie("accessToken")
            .clearCookie("refreshToken")
            .status(200)
            .json({
            success: true,
            message: "User logout successful",
        });
    }
    catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({
            success: false,
            message: "Logout failed. Please try again.",
        });
    }
}
//# sourceMappingURL=auth.js.map