import { DateTime } from "luxon";
import { ObjectId } from "mongodb";

export interface Booking {
  _id?: ObjectId;
  userId: ObjectId;
  flightId: ObjectId;
  bookedAt: DateTime;
  status: "confirmed" | "cancelled";
}

export interface BookingDTO {
  id: string;
  userId: string;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  flight: {
    id: string;
    airline: string;
    flightNumber: string;
    departureCity: string;
    departureCode: string;
    arrivalCity: string;
    arrivalCode: string;
    departureTime: string;
    arrivalTime: string;
    durationMinutes: number;
    price: number;
    currency: string;
  };
}
