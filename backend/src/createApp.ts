import express, { Express } from "express";
import { connectToDatabase } from "./lib/mongoClient";
import authRouter from "./routes/authRouter";
import bookingsRouter from "./routes/bookingsRouter";
import flightsRouter from "./routes/flightsRouter";
import { errorHandler } from "./middleware/errorHandler";
import cors from "cors";

export const createApp = async (): Promise<Express> => {
  const app = express();

  await connectToDatabase();

  app.use(
    cors({
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
    }),
  );

  app.use(express.json());

  app.use("/api/auth", authRouter);

  app.use("/api/flights", flightsRouter);

  app.use("/api/bookings", bookingsRouter);

  app.use(errorHandler);

  return app;
};
