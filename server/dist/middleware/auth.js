"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../utils/jwt");
function authMiddleware(req, res, next) {
    try {
        const token = req.cookies.accessToken || req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({
                success: false,
                message: "Access denied. No token provided.",
            });
            return;
        }
        const decoded = (0, jwt_1.verifyAccessToken)(token);
        if (!decoded) {
            res.status(401).json({
                success: false,
                message: "Invalid or expired token.",
            });
            return;
        }
        req.userId = decoded.userId;
        req.email = decoded.email;
        next();
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: "Authentication failed.",
        });
    }
}
//# sourceMappingURL=auth.js.map