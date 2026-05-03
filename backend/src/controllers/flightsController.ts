import { NextFunction, Request, Response } from "express";
import { FlightSearchParams, FlightService } from "../services/FlightService";
import { HttpError } from "../utils/HttpError";

type ReqQueryParams = Partial<
  Omit<FlightSearchParams, "maxPrice" | "minPrice" | "maxDuration"> & {
    maxPrice: string;
    minPrice: string;
    maxDuration: string;
    sort: "cheapest" | "fastest";
  }
>;

const parseNumberParam = (value: string, fieldName: string): number => {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    throw new HttpError(400, `${fieldName} must be a valid number`);
  }

  return parsed;
};

export const getFlights = async (
  req: Request<{}, {}, {}, ReqQueryParams>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const {
      origin,
      destination,
      departureDate,
      airline,
      maxPrice,
      minPrice,
      maxDuration,
      sort,
    } = req.query;

    const searchParams: FlightSearchParams = {};

    if (origin) searchParams.origin = origin;
    if (destination) searchParams.destination = destination;
    if (departureDate) searchParams.departureDate = departureDate;
    if (airline) searchParams.airline = airline;
    if (maxPrice)
      searchParams.maxPrice = parseNumberParam(maxPrice, "maxPrice");
    if (minPrice)
      searchParams.minPrice = parseNumberParam(minPrice, "minPrice");
    if (maxDuration)
      searchParams.maxDuration = parseNumberParam(maxDuration, "maxDuration");
    if (sort) searchParams.sort = sort;

    const flights = await FlightService.search(searchParams);

    res.status(200).json(flights);
  } catch (err) {
    next(err);
  }
};

export const getFlightById = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const flight = await FlightService.getById(req.params.id);

    if (!flight) {
      throw new HttpError(404, "Flight not found");
    }

    res.status(200).json(flight);
  } catch (err) {
    next(err);
  }
};
