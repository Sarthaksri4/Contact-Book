"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAccessToken = generateAccessToken;
exports.generateRefreshToken = generateRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function generateAccessToken(userId, email) {
    const secret = process.env.JWT_SECRET || "default-secret";
    const expiresIn = process.env.ACCESS_TOKEN_EXPIRY || "15m";
    return jsonwebtoken_1.default.sign({ userId, email }, secret, { expiresIn });
}
function generateRefreshToken(userId, email) {
    const secret = process.env.JWT_REFRESH_SECRET || "default-refresh-secret";
    const expiresIn = process.env.REFRESH_TOKEN_EXPIRY || "7d";
    return jsonwebtoken_1.default.sign({ userId, email }, secret, { expiresIn });
}
function verifyAccessToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "default-secret");
        return decoded;
    }
    catch {
        return null;
    }
}
function verifyRefreshToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_REFRESH_SECRET || "default-refresh-secret");
        return decoded;
    }
    catch {
        return null;
    }
}
//# sourceMappingURL=jwt.js.map