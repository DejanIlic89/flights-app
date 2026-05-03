import dotenv from "dotenv";
import request from "supertest";
import { expect } from "chai";
import { Express } from "express";
import { createApp } from "../createApp";

dotenv.config();

describe("Bookings API", () => {
  let app: Express;
  let token: string;
  let flightId: string;

  before(async () => {
    app = await createApp();

    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({
        email: "dejan@perk.com",
        password: process.env.USER_PASSWORD || "Password123!",
      });

    token = loginResponse.body.token;

    const flightsResponse = await request(app).get("/api/flights");

    expect(flightsResponse.status).to.equal(200);
    expect(flightsResponse.body).to.be.an("array");
    expect(flightsResponse.body.length).to.be.greaterThan(0);

    flightId = flightsResponse.body[0].id;
  });

  describe("POST /api/bookings", () => {
    it("should create a booking for an authenticated user", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({
          flightId,
        });

      expect(response.status).to.equal(201);
      expect(response.body).to.have.property("id");
      expect(response.body).to.have.property("userId");
      expect(response.body).to.have.property("status", "confirmed");
      expect(response.body).to.have.property("bookedAt");
      expect(response.body).to.have.property("flight");

      expect(response.body.flight).to.include({
        id: flightId,
      });
    });

    it("should return 401 when token is missing", async () => {
      const response = await request(app).post("/api/bookings").send({
        flightId,
      });

      expect(response.status).to.equal(401);
      expect(response.body).to.deep.equal({
        message: "Invalid or expired token",
      });
    });

    it("should return 400 when flightId is missing", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).to.equal(400);
      expect(response.body).to.deep.equal({
        message: "Flight id is required",
      });
    });
  });

  describe("GET /api/bookings/me", () => {
    it("should return bookings for the authenticated user", async () => {
      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an("array");
      expect(response.body.length).to.be.greaterThan(0);

      response.body.forEach(
        (booking: {
          userId: string;
          status: string;
          flight: { id: string };
        }) => {
          expect(booking.userId).to.be.a("string");
          expect(booking.status).to.be.oneOf(["confirmed", "cancelled"]);
          expect(booking.flight).to.have.property("id");
        },
      );
    });

    it("should return 401 when token is missing", async () => {
      const response = await request(app).get("/api/bookings/me");

      expect(response.status).to.equal(401);
      expect(response.body).to.deep.equal({
        message: "Invalid or expired token",
      });
    });
  });
});
