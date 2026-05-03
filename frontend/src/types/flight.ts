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

export type FlightSearchParams = Partial<{
  origin: string;
  destination: string;
  departureDate: string;
  airline: string;
  minPrice: string;
  maxPrice: string;
  maxDuration: string;
  sort: "cheapest" | "fastest" | "earliest";
}>;
