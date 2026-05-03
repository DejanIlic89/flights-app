import { NextFunction, Request, Response } from "express";
import { BookingService } from "../services/BookingService";
import { HttpError } from "../utils/HttpError";

type CreateBookingBody = {
  flightId?: string;
};

export const createBooking = async (
  req: Request<{}, {}, CreateBookingBody>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { flightId } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      throw new HttpError(401, "Unauthorized");
    }

    if (!flightId) {
      throw new HttpError(400, "Flight id is required");
    }

    const booking = await BookingService.create(userId, flightId);

    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      throw new HttpError(401, "Unauthorized");
    }

    const bookings = await BookingService.getByUserId(userId);

    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
};
