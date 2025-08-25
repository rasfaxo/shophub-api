import bcrypt from "bcryptjs";
import jwt, { SignOptions, Secret } from "jsonwebtoken";
import { authRepository } from "./auth.repository";
import { AppError } from "../../common/errors/AppError";
import { env } from "../../config/env";
import { Role } from "@prisma/client";

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  private accessExpiresIn: `${number}${"m" | "h" | "d"}` = "15m";
  private refreshExpiresIn: `${number}${"m" | "h" | "d"}` = "7d";

  private signAccessToken(user: { id: string; email: string; role: Role }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: "access",
    } as const;
    const options: SignOptions = { expiresIn: this.accessExpiresIn };
    return jwt.sign(payload, env.JWT_ACCESS_SECRET as Secret, options);
  }

  private signRefreshToken(user: { id: string; email: string; role: Role }) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      type: "refresh",
    } as const;
    const options: SignOptions = { expiresIn: this.refreshExpiresIn };
    return jwt.sign(payload, env.JWT_REFRESH_SECRET as Secret, options);
  }

  private buildTokenPair(user: {
    id: string;
    email: string;
    role: Role;
  }): TokenPair {
    return {
      accessToken: this.signAccessToken(user),
      refreshToken: this.signRefreshToken(user),
    };
  }

  async register(email: string, password: string, role?: Role) {
    const existing = await authRepository.findByEmail(email);
    if (existing) throw new AppError("Email already in use", 409);
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await authRepository.createUser({ email, passwordHash, role });
    const tokens = this.buildTokenPair(user);
    return {
      user: { id: user.id, email: user.email, role: user.role },
      ...tokens,
    };
  }

  async login(email: string, password: string) {
    const user = await authRepository.findByEmail(email);
    if (!user) throw new AppError("Invalid credentials", 401);
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError("Invalid credentials", 401);
    const tokens = this.buildTokenPair(user);
    return {
      user: { id: user.id, email: user.email, role: user.role },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as any;
      if (payload.type !== "refresh") throw new AppError("Invalid token", 401);
      const user = await authRepository.findByEmail(payload.email);
      if (!user) throw new AppError("User not found", 404);
      const tokens = this.buildTokenPair(user);
      return {
        user: { id: user.id, email: user.email, role: user.role },
        ...tokens,
      };
    } catch (e) {
      throw new AppError("Invalid token", 401);
    }
  }
}

export const authService = new AuthService();
