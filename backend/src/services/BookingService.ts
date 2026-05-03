import { ObjectId } from "mongodb";
import { getDb } from "../lib/mongoClient";
import { Booking, BookingDTO } from "../models/Booking";
import { HttpError } from "../utils/HttpError";
import { FlightService } from "./FlightService";
import { DateTime } from "luxon";
import { FlightDTO } from "../models/Flight";

type RawBooking = Omit<Booking, "bookedAt"> & {
  bookedAt: Date;
};

export class BookingService {
  static async create(userId: string, flightId: string): Promise<BookingDTO> {
    if (!ObjectId.isValid(userId)) {
      throw new HttpError(401, "Invalid authenticated user");
    }

    if (!ObjectId.isValid(flightId)) {
      throw new HttpError(400, "Invalid flight id");
    }

    const flight = await FlightService.getById(flightId);

    if (!flight) {
      throw new HttpError(404, "Flight not found");
    }

    const bookingToInsert: RawBooking = {
      userId: new ObjectId(userId),
      flightId: new ObjectId(flightId),
      status: "confirmed",
      bookedAt: new Date(),
    };

    const result = await BookingService.collection.insertOne(bookingToInsert);

    const insertedBooking: Booking = {
      _id: result.insertedId,
      userId: bookingToInsert.userId,
      flightId: bookingToInsert.flightId,
      status: bookingToInsert.status,
      bookedAt: DateTime.fromJSDate(bookingToInsert.bookedAt),
    };

    return BookingService.mapToBookingDTO(insertedBooking, flight);
  }

  static async getByUserId(userId: string): Promise<BookingDTO[]> {
    if (!ObjectId.isValid(userId)) {
      throw new HttpError(401, "Invalid authenticated user");
    }

    const rawBookings = await BookingService.collection
      .find({ userId: new ObjectId(userId) })
      .sort({ bookedAt: -1 })
      .toArray();

    const bookingDtoPromises = rawBookings.map(async (rawBooking) => {
      const booking = BookingService.mapToBooking(rawBooking);
      const flight = await FlightService.getById(
        rawBooking.flightId.toString(),
      );

      if (!flight) {
        throw new HttpError(404, "Flight not found for booking");
      }

      return BookingService.mapToBookingDTO(booking, flight);
    });

    return await Promise.all(bookingDtoPromises);
  }

  private static get collection() {
    return getDb().collection<RawBooking>("bookings");
  }

  private static mapToBooking(rawBooking: RawBooking): Booking {
    return {
      ...rawBooking,
      bookedAt: DateTime.fromJSDate(rawBooking.bookedAt),
    };
  }

  private static mapToBookingDTO(
    booking: Booking,
    flight: FlightDTO,
  ): BookingDTO {
    return {
      id: booking._id?.toString() ?? "",
      userId: booking.userId?.toString() ?? "",
      status: booking.status,
      bookedAt: booking.bookedAt.toISO() ?? "",
      flight: {
        id: flight.id,
        airline: flight.airline,
        flightNumber: flight.flightNumber,
        departureCity: flight.departureCity,
        departureCode: flight.departureCode,
        arrivalCity: flight.arrivalCity,
        arrivalCode: flight.arrivalCode,
        departureTime: flight.departureTime,
        arrivalTime: flight.arrivalTime,
        durationMinutes: flight.durationMinutes,
        price: flight.price,
        currency: flight.currency,
      },
    };
  }
}
