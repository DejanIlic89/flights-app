import { useMemo, useState } from "react";
import type { UserDTO } from "../types/auth";
import { AuthContext, type AuthContextValue } from "./AuthContext";

type AuthState = {
  token: string | null;
  user: UserDTO | null;
};

const AUTH_STORAGE_KEY = "flightbooker-auth";

const getInitialAuthState = (): AuthState => {
  const storedValue = localStorage.getItem(AUTH_STORAGE_KEY);

  if (!storedValue) {
    return {
      token: null,
      user: null,
    };
  }

  try {
    return JSON.parse(storedValue) as AuthState;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);

    return {
      token: null,
      user: null,
    };
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>(getInitialAuthState);

  const login = (token: string, user: UserDTO) => {
    const nextState = { token, user };

    setAuthState(nextState);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
  };

  const logout = () => {
    setAuthState({
      token: null,
      user: null,
    });

    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      token: authState.token,
      user: authState.user,
      login,
      logout,
      isAuthenticated: Boolean(authState.token && authState.user),
    }),
    [authState],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
