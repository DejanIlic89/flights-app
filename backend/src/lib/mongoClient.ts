import { Db, MongoClient } from "mongodb";

const url = process.env.MONGO_URI || "mongodb://localhost:27017";
let db: Db;

export const connectToDatabase = async () => {
  try {
    const client = await new MongoClient(url).connect();
    db = client.db("flightBooker");
    console.log("Connected to DB.");
  } catch (err) {
    throw new Error(`Failed to connect to database at ${url}: ${err}`);
  }
};

export const getDb = (): Db => {
  if (!db) {
    throw new Error("Database connection has not been initialized yet");
  }

  return db;
};
