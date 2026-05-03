import { NextFunction, Request, Response } from "express";
import { AuthService } from "../services/AuthService";
import { HttpError } from "../utils/HttpError";

type LoginBody = {
  email?: string;
  password?: string;
};

export const login = async (
  req: Request<{}, {}, LoginBody>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new HttpError(400, "Email and password are required");
    }

    const result = await AuthService.login(email, password);

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
