import { Request, Response } from "express";
import { authService } from "./auth.service";

export const register = async (req: Request, res: Response) => {
  const { email, password, role } = req.body;
  const result = await authService.register(email, password, role);
  res.status(201).json(result);
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json(result);
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  const result = await authService.refresh(refreshToken);
  res.json(result);
};
