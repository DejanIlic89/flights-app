import { MongoClient } from "mongodb";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { DateTime } from "luxon";
import { User } from "../models/User";
import { RawFlight } from "../services/FlightService";

dotenv.config();

const AIRPORTS: Record<string, string> = {
  BEG: "Belgrade",
  BCN: "Barcelona",
  ZRH: "Zurich",
  EDI: "Edinburgh",
  LHR: "London",
  CDG: "Paris",
  FCO: "Rome",
  VIE: "Vienna",
  DXB: "Dubai",
  AMS: "Amsterdam",
  JFK: "New York",
};

type RoutePairDefinition = {
  codeA: string;
  codeB: string;
  minDuration: number;
  maxDuration: number;
  minPrice: number;
  maxPrice: number;
  airlines: string[];
};

type RouteDefinition = {
  departureCode: string;
  arrivalCode: string;
  minDuration: number;
  maxDuration: number;
  minPrice: number;
  maxPrice: number;
  airlines: string[];
};

type RawUser = Omit<User, "createdAt"> & { createdAt: Date };

const ROUTE_PAIRS: RoutePairDefinition[] = [
  {
    codeA: "BEG",
    codeB: "BCN",
    minDuration: 150,
    maxDuration: 210,
    minPrice: 85,
    maxPrice: 210,
    airlines: ["AirSerbia", "Lufthansa", "WizzAir"],
  },
  {
    codeA: "BEG",
    codeB: "ZRH",
    minDuration: 100,
    maxDuration: 150,
    minPrice: 70,
    maxPrice: 180,
    airlines: ["AirSerbia", "SWISS", "Lufthansa"],
  },
  {
    codeA: "BEG",
    codeB: "EDI",
    minDuration: 180,
    maxDuration: 250,
    minPrice: 110,
    maxPrice: 240,
    airlines: ["Lufthansa", "SWISS", "Global Jet"],
  },
  {
    codeA: "BEG",
    codeB: "LHR",
    minDuration: 160,
    maxDuration: 220,
    minPrice: 90,
    maxPrice: 220,
    airlines: ["AirSerbia", "Lufthansa", "SWISS"],
  },
  {
    codeA: "BEG",
    codeB: "CDG",
    minDuration: 145,
    maxDuration: 195,
    minPrice: 85,
    maxPrice: 200,
    airlines: ["AirSerbia", "Lufthansa", "SWISS"],
  },
  {
    codeA: "BEG",
    codeB: "FCO",
    minDuration: 80,
    maxDuration: 120,
    minPrice: 60,
    maxPrice: 150,
    airlines: ["AirSerbia", "Ryanair", "Cloud Nine"],
  },
  {
    codeA: "BEG",
    codeB: "VIE",
    minDuration: 55,
    maxDuration: 90,
    minPrice: 45,
    maxPrice: 120,
    airlines: ["AirSerbia", "Austrian", "WizzAir"],
  },
  {
    codeA: "BEG",
    codeB: "DXB",
    minDuration: 300,
    maxDuration: 380,
    minPrice: 220,
    maxPrice: 480,
    airlines: ["AirSerbia", "SkyHigh Air", "Global Jet"],
  },
  {
    codeA: "BCN",
    codeB: "ZRH",
    minDuration: 95,
    maxDuration: 140,
    minPrice: 65,
    maxPrice: 170,
    airlines: ["SWISS", "Ryanair", "Budget Fly"],
  },
  {
    codeA: "LHR",
    codeB: "JFK",
    minDuration: 420,
    maxDuration: 520,
    minPrice: 320,
    maxPrice: 780,
    airlines: ["Oceanic", "Global Jet", "SWISS"],
  },
  {
    codeA: "AMS",
    codeB: "FCO",
    minDuration: 120,
    maxDuration: 170,
    minPrice: 80,
    maxPrice: 190,
    airlines: ["Budget Fly", "SWISS", "Global Jet"],
  },
  {
    codeA: "CDG",
    codeB: "DXB",
    minDuration: 360,
    maxDuration: 430,
    minPrice: 240,
    maxPrice: 520,
    airlines: ["Oceanic", "SkyHigh Air", "Global Jet"],
  },
];

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomItem = <T>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)]!;

const expandRoutePairs = (
  routePairs: RoutePairDefinition[],
): RouteDefinition[] => {
  return routePairs.flatMap((routePair) => [
    {
      departureCode: routePair.codeA,
      arrivalCode: routePair.codeB,
      minDuration: routePair.minDuration,
      maxDuration: routePair.maxDuration,
      minPrice: routePair.minPrice,
      maxPrice: routePair.maxPrice,
      airlines: routePair.airlines,
    },
    {
      departureCode: routePair.codeB,
      arrivalCode: routePair.codeA,
      minDuration: routePair.minDuration,
      maxDuration: routePair.maxDuration,
      minPrice: routePair.minPrice,
      maxPrice: routePair.maxPrice,
      airlines: routePair.airlines,
    },
  ]);
};

const ROUTES: RouteDefinition[] = expandRoutePairs(ROUTE_PAIRS);

const generateFlights = (count: number): RawFlight[] => {
  const flights: RawFlight[] = [];

  for (let i = 0; i < count; i++) {
    const route = randomItem(ROUTES);

    const departureTime = DateTime.now()
      .plus({ days: randomInt(0, 29) })
      .set({
        hour: randomInt(5, 22),
        minute: randomItem([0, 15, 30, 45]),
        second: 0,
        millisecond: 0,
      });

    const durationMinutes = randomInt(route.minDuration, route.maxDuration);
    const arrivalTime = departureTime.plus({ minutes: durationMinutes });

    flights.push({
      airline: randomItem(route.airlines),
      flightNumber: `FL${randomInt(1000, 9999)}`,
      departureCode: route.departureCode,
      departureCity: AIRPORTS[route.departureCode]!,
      arrivalCode: route.arrivalCode,
      arrivalCity: AIRPORTS[route.arrivalCode]!,
      departureTime: departureTime.toJSDate(),
      arrivalTime: arrivalTime.toJSDate(),
      durationMinutes,
      price: randomInt(route.minPrice, route.maxPrice),
      currency: "EUR",
    });
  }

  return flights;
};

const generateUsers = async (): Promise<RawUser[]> => {
  const saltRounds = 10;
  const commonPassword = process.env.USER_PASSWORD!;

  const hashedPassword = await bcrypt.hash(commonPassword, saltRounds);

  return [
    {
      name: "Dejan Traveler",
      email: "dejan@perk.com",
      passwordHash: hashedPassword,
      role: "traveler",
      createdAt: new Date(),
    },
    {
      name: "Bob Boss",
      email: "bob@perk.com",
      passwordHash: hashedPassword,
      role: "approver",
      createdAt: new Date(),
    },
  ];
};

async function seed() {
  const client = new MongoClient(
    process.env.MONGO_URI || "mongodb://localhost:27017",
  );

  try {
    await client.connect();
    const db = client.db("flightBooker");

    await db.collection("bookings").deleteMany({});
    await db.collection("flights").deleteMany({});
    await db.collection("users").deleteMany({});

    const flightData = generateFlights(800);
    await db.collection("flights").insertMany(flightData);

    const usersData = await generateUsers();
    await db.collection("users").insertMany(usersData);

    console.log(
      `✅ Seeded ${flightData.length} flights and ${usersData.length} test users successfully!`,
    );
  } catch (err) {
    console.error("❌ Seed error:", err);
  } finally {
    await client.close();
  }
}

seed();
