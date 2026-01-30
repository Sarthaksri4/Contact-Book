import jwt, { JwtPayload } from "jsonwebtoken";

export interface TokenPayload extends JwtPayload {
  userId: string;
  email: string;
}

export function generateAccessToken(userId: string, email: string): string {
  const secret = process.env.JWT_SECRET || "default-secret";
  const expiresIn = process.env.ACCESS_TOKEN_EXPIRY || "15m";
  return jwt.sign(
    { userId, email },
    secret,
    { expiresIn } as any
  );
}

export function generateRefreshToken(userId: string, email: string): string {
  const secret = process.env.JWT_REFRESH_SECRET || "default-refresh-secret";
  const expiresIn = process.env.REFRESH_TOKEN_EXPIRY || "7d";
  return jwt.sign(
    { userId, email },
    secret,
    { expiresIn } as any
  );
}

export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "default-secret"
    ) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || "default-refresh-secret"
    ) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}
