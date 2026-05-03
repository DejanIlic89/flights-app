import { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/HttpError";
import { AuthService, TokenPayload } from "../services/AuthService";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new HttpError(401, "No token provided");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new HttpError(401, "No token provided");
    }

    req.user = AuthService.verifyToken(token);
    next();
  } catch (_err) {
    next(new HttpError(401, "Invalid or expired token"));
  }
};
