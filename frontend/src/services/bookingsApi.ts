import type { BookingDTO, CreateBookingPayload } from "../types/booking";
import { API_BASE_URL } from "./api";
import { ApiError } from "./ApiError";

export const createBooking = async (
  payload: CreateBookingPayload,
  token: string,
): Promise<BookingDTO> => {
  const response = await fetch(`${API_BASE_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || "Failed to create booking",
    );
  }

  return data;
};

export const fetchMyBookings = async (token: string): Promise<BookingDTO[]> => {
  const response = await fetch(`${API_BASE_URL}/bookings/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || "Failed to fetch bookings",
    );
  }

  return data;
};
