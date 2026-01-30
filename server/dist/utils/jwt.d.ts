import { JwtPayload } from "jsonwebtoken";
export interface TokenPayload extends JwtPayload {
    userId: string;
    email: string;
}
export declare function generateAccessToken(userId: string, email: string): string;
export declare function generateRefreshToken(userId: string, email: string): string;
export declare function verifyAccessToken(token: string): TokenPayload | null;
export declare function verifyRefreshToken(token: string): TokenPayload | null;
//# sourceMappingURL=jwt.d.ts.map