import { useContext } from "react";
import { AuthContext, type AuthContextValue } from "./AuthContext";

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }

  return context;
};
