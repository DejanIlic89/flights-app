import type { FlightDTO, FlightSearchParams } from "../types/flight";
import { API_BASE_URL } from "./api";
import { ApiError } from "./ApiError";

const buildQueryString = (params: FlightSearchParams): string => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
};

export const fetchFlights = async (
  params: FlightSearchParams = {},
): Promise<FlightDTO[]> => {
  const queryString = buildQueryString(params);

  const response = await fetch(`${API_BASE_URL}/flights${queryString}`);

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || "Failed to fetch flights",
    );
  }

  return data;
};
