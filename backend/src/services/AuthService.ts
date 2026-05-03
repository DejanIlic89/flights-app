import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getDb } from "../lib/mongoClient";
import { User, UserDTO } from "../models/User";
import { HttpError } from "../utils/HttpError";

type RawUser = Omit<User, "createdAt"> & { createdAt: Date };

export interface TokenPayload {
  userId: string;
  email: string;
  role: "traveler" | "approver";
}

export class AuthService {
  static comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  static generateToken(payload: TokenPayload): string {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(payload, secret, { expiresIn: "1h" });
  }

  static verifyToken(token: string): TokenPayload {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    return jwt.verify(token, secret) as TokenPayload;
  }

  static async login(
    email: string,
    password: string,
  ): Promise<{ token: string; user: UserDTO }> {
    const user = await AuthService.collection.findOne({ email });

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    const passwordMatches = await AuthService.comparePassword(
      password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new HttpError(401, "Invalid email or password");
    }

    const userDTO = AuthService.mapToUserDTO(user);
    const token = AuthService.generateToken({
      userId: user._id!.toString(),
      email: user.email,
      role: user.role,
    });

    return { token, user: userDTO };
  }

  private static get collection() {
    return getDb().collection<RawUser>("users");
  }

  private static mapToUserDTO(rawUser: RawUser): UserDTO {
    return {
      id: rawUser._id?.toString() ?? "",
      name: rawUser.name,
      email: rawUser.email,
      role: rawUser.role,
    };
  }
}
