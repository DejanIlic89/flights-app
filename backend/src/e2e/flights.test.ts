import dotenv from "dotenv";
import request from "supertest";
import { expect } from "chai";
import { Express } from "express";
import { createApp } from "../createApp";

dotenv.config();

describe("Flights API", () => {
  let app: Express;

  before(async () => {
    app = await createApp();
  });

  describe("GET /api/flights", () => {
    it("should return flights without filters", async () => {
      const response = await request(app).get("/api/flights");

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an("array");
      expect(response.body.length).to.be.greaterThan(0);
    });

    it("should filter flights by origin", async () => {
      const response = await request(app).get("/api/flights").query({
        origin: "Belgrade",
      });

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an("array");

      response.body.forEach((flight: { departureCity: string }) => {
        expect(flight.departureCity).to.equal("Belgrade");
      });
    });

    it("should filter flights by destination", async () => {
      const response = await request(app).get("/api/flights").query({
        destination: "Barcelona",
      });

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an("array");

      response.body.forEach((flight: { arrivalCity: string }) => {
        expect(flight.arrivalCity).to.equal("Barcelona");
      });
    });

    it("should filter flights by origin and destination", async () => {
      const response = await request(app).get("/api/flights").query({
        origin: "Belgrade",
        destination: "Barcelona",
      });

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an("array");

      response.body.forEach(
        (flight: { departureCity: string; arrivalCity: string }) => {
          expect(flight.departureCity).to.equal("Belgrade");
          expect(flight.arrivalCity).to.equal("Barcelona");
        },
      );
    });

    it("should return 400 for invalid departureDate", async () => {
      const response = await request(app).get("/api/flights").query({
        departureDate: "not-a-date",
      });

      expect(response.status).to.equal(400);
      expect(response.body).to.deep.equal({
        message: "Departure date must be a valid date",
      });
    });
  });
});
