import type { FlightDTO } from "./flight";

export interface BookingDTO {
  id: string;
  userId: string;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  flight: FlightDTO;
}

export interface CreateBookingPayload {
  flightId: string;
}
