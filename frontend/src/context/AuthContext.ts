import { createContext } from "react";
import type { UserDTO } from "../types/auth";

type AuthState = {
  token: string | null;
  user: UserDTO | null;
};

export type AuthContextValue = AuthState & {
  login: (token: string, user: UserDTO) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
