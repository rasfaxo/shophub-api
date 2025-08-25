import { prisma } from "../../config/prisma";
import { Role } from "@prisma/client";

export interface CreateUserData {
  email: string;
  passwordHash: string;
  role?: Role;
}

class AuthRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async createUser(data: CreateUserData) {
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role || Role.USER,
      },
    });
  }
}

export const authRepository = new AuthRepository();
