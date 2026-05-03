import { ObjectId } from "mongodb";
import { getDb } from "../lib/mongoClient";
import { Flight, FlightDTO } from "../models/Flight";
import { DateTime } from "luxon";
import { HttpError } from "../utils/HttpError";

export type RawFlight = Omit<Flight, "departureTime" | "arrivalTime"> & {
  departureTime: Date;
  arrivalTime: Date;
};

type MongoQueryFilters = Partial<{
  departureCity: { $regex: string; $options: string };
  arrivalCity: { $regex: string; $options: string };
  airline: { $regex: string; $options: string };
  departureTime: { $gte: Date; $lte: Date };
  durationMinutes: { $lte: number };
  price: { $lte?: number; $gte?: number };
}>;

export type FlightSearchParams = Partial<{
  origin: string;
  destination: string;
  departureDate: string;
  airline: string;
  minPrice: number;
  maxPrice: number;
  maxDuration: number;
  sort: "cheapest" | "fastest" | "earliest";
}>;

export class FlightService {
  static async getById(id: string): Promise<FlightDTO | null> {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    const doc = await FlightService.collection.findOne({
      _id: new ObjectId(id),
    });

    if (!doc) {
      return null;
    }

    const flight = FlightService.mapToFlight(doc);
    return FlightService.mapToFlightDTO(flight);
  }

  static async search(filters: FlightSearchParams): Promise<FlightDTO[]> {
    const query: MongoQueryFilters = {};

    if (filters.origin) {
      query.departureCity = {
        $regex: `^${filters.origin.trim()}$`,
        $options: "i",
      };
    }

    if (filters.destination) {
      query.arrivalCity = {
        $regex: `^${filters.destination.trim()}$`,
        $options: "i",
      };
    }

    if (filters.airline) {
      query.airline = {
        $regex: `^${filters.airline.trim()}$`,
        $options: "i",
      };
    }

    if (filters.departureDate) {
      const departureDay = DateTime.fromISO(filters.departureDate);

      if (!departureDay.isValid) {
        throw new HttpError(400, "Departure date must be a valid date");
      }

      if (departureDay.startOf("day") < DateTime.now().startOf("day")) {
        throw new HttpError(400, "Departure date cannot be in the past");
      }

      query.departureTime = {
        $gte: departureDay.startOf("day").toJSDate(),
        $lte: departureDay.endOf("day").toJSDate(),
      };
    }

    if (filters.maxDuration !== undefined) {
      query.durationMinutes = { $lte: filters.maxDuration };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
    }

    let cursor = FlightService.collection.find(query);

    if (filters.sort === "cheapest") {
      cursor = cursor.sort({ price: 1 });
    }

    if (filters.sort === "fastest") {
      cursor = cursor.sort({ durationMinutes: 1 });
    }

    if (filters.sort === "earliest") {
      cursor = cursor.sort({ departureTime: 1 });
    }

    const rawFlights = await cursor.toArray();

    return rawFlights
      .map(FlightService.mapToFlight)
      .map(FlightService.mapToFlightDTO);
  }

  private static get collection() {
    return getDb().collection<RawFlight>("flights");
  }

  private static mapToFlight(doc: RawFlight): Flight {
    return {
      ...doc,
      departureTime: DateTime.fromJSDate(doc.departureTime),
      arrivalTime: DateTime.fromJSDate(doc.arrivalTime),
    };
  }

  private static mapToFlightDTO(flight: Flight): FlightDTO {
    return {
      id: flight._id?.toString() ?? "",
      airline: flight.airline,
      flightNumber: flight.flightNumber,
      departureCity: flight.departureCity,
      departureCode: flight.departureCode,
      arrivalCity: flight.arrivalCity,
      arrivalCode: flight.arrivalCode,
      departureTime: flight.departureTime.toISO() ?? "",
      arrivalTime: flight.arrivalTime.toISO() ?? "",
      durationMinutes: flight.durationMinutes,
      price: flight.price,
      currency: flight.currency,
    };
  }
}
