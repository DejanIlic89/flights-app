import type { LoginResponse } from "../types/auth";
import { API_BASE_URL } from "./api";
import { ApiError } from "./ApiError";

type LoginPayload = {
  email: string;
  password: string;
};

export const loginRequest = async (
  payload: LoginPayload,
): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(response.status, data.message || "Login failed");
  }

  return data;
};
