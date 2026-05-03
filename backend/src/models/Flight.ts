import { DateTime } from "luxon";
import { ObjectId } from "mongodb";
export interface Flight {
  _id?: ObjectId;
  airline: string;
  flightNumber: string;
  departureCity: string;
  departureCode: string;
  arrivalCity: string;
  arrivalCode: string;
  departureTime: DateTime;
  arrivalTime: DateTime;
  durationMinutes: number;
  price: number;
  currency: string;
}

export interface FlightDTO {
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
}
