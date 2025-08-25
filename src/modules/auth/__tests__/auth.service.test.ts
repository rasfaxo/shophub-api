import { authService } from "../auth.service";
import { authRepository } from "../auth.repository";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";

jest.mock("../auth.repository", () => ({
  authRepository: {
    findByEmail: jest.fn(),
    createUser: jest.fn(),
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(async () => "hashed"),
  compare: jest.fn(async (p: string) => p === "password123"),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(() => "token"),
  verify: jest.fn(() => ({ email: "a@test.com", type: "refresh" })),
}));

describe("AuthService", () => {
  const repo = authRepository as jest.Mocked<typeof authRepository>;
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("register creates user and returns tokens", async () => {
    repo.findByEmail.mockResolvedValueOnce(null as any);
    repo.createUser.mockResolvedValueOnce({
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      role: Role.USER,
    } as any);
    const result = await authService.register("a@test.com", "password123");
    expect(result.user.email).toBe("a@test.com");
    expect(result.accessToken).toBe("token");
    expect(jwt.sign).toHaveBeenCalled();
  });

  test("login fails with invalid credentials", async () => {
    repo.findByEmail.mockResolvedValueOnce(null as any);
    await expect(
      authService.login("a@test.com", "password123")
    ).rejects.toThrow("Invalid credentials");
  });

  test("login succeeds", async () => {
    repo.findByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      role: Role.ADMIN,
    } as any);
    const result = await authService.login("a@test.com", "password123");
    expect(result.user.role).toBe(Role.ADMIN);
    expect(result.accessToken).toBe("token");
  });

  test("refresh returns new tokens", async () => {
    repo.findByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@test.com",
      passwordHash: "hashed",
      role: Role.USER,
    } as any);
    const result = await authService.refresh("whatever");
    expect(result.accessToken).toBe("token");
  });
});
