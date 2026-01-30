import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { RegisterSchema, LoginSchema } from "../utils/validation";
import { AuthRequest } from "../middleware/auth";

const prisma = new PrismaClient();

export async function register(req: Request, res: Response): Promise<void> {
  try {
    console.log("Registration request body:", req.body);
    const validation = RegisterSchema.safeParse(req.body);

    if (!validation.success) {
      console.log("Validation failed:", validation.error.flatten());
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const { email, password } = validation.data;
    console.log("Validated email:", email);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.log("User already exists:", email);
      res.status(400).json({
        success: false,
        message: "User already exists. Please sign in to continue.",
      });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Password hashed successfully");

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    console.log("User created successfully:", user.id);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "User registration failed. Please try again.",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    console.log("Login request body:", req.body);
    const validation = LoginSchema.safeParse(req.body);

    if (!validation.success) {
      console.log("Login validation failed:", validation.error.flatten());
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
      return;
    }

    const { email, password } = validation.data;
    console.log("Validated login email:", email);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log("User not found:", email);
      res.status(401).json({
        success: false,
        message: "User is not registered. Please sign up to continue.",
      });
      return;
    }

    console.log("User found, checking password");
    console.log("Stored password hash length:", user.password.length);
    console.log("Stored password hash first 20 chars:", user.password.substring(0, 20));
    console.log("Provided password:", password);
    console.log("Provided password length:", password.length);
    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    console.log("Password match result:", passwordMatch);

    if (!passwordMatch) {
      console.log("Password mismatch for user:", email);
      res.status(401).json({
        success: false,
        message: "Password is incorrect",
      });
      return;
    }

    console.log("Password matched, generating tokens");
    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email);
    const refreshToken = generateRefreshToken(user.id, user.email);

    // Save refresh token to database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    console.log("Saving refresh token");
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
      sameSite: "strict" as const,
    };

    const refreshTokenOptions = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict" as const,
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
  } catch (error) {
    const err = error instanceof Error ? error.message : JSON.stringify(error);
    console.error("Login error full:", err);
    console.error("Login error stack:", error instanceof Error ? error.stack : "No stack");
    res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
      error: err,
    });
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;
    const cookieRefreshToken =
      req.cookies.refreshToken || req.headers.authorization?.split(" ")[1];

    const token = refreshToken || cookieRefreshToken;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Refresh token not provided",
      });
      return;
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(token);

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
    const newAccessToken = generateAccessToken(decoded.userId, decoded.email);

    const accessTokenOptions = {
      expires: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict" as const,
    };

    res
      .cookie("accessToken", newAccessToken, accessTokenOptions)
      .status(200)
      .json({
        success: true,
        message: "Token refreshed successfully",
        accessToken: newAccessToken,
      });
  } catch (error) {
    console.error("Token refresh error:", error);
    res.status(500).json({
      success: false,
      message: "Token refresh failed. Please try again.",
    });
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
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
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Logout failed. Please try again.",
    });
  }
}
