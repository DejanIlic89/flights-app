import dotenv from "dotenv";
import request from "supertest";
import { Express } from "express";
import { createApp } from "../createApp";
import { expect } from "chai";

dotenv.config();

describe("Auth API", () => {
  let app: Express;

  before(async () => {
    app = await createApp();
  });

  describe("POST /api/auth/login", () => {
    it("should return token and user valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "dejan@perk.com",
          password: process.env.USER_PASSWORD || "Password123!",
        });

      expect(response.status).to.equal(200);
      expect(response.body).to.have.property("token");
      expect(response.body).to.have.property("user");

      expect(response.body.user).to.include({
        email: "dejan@perk.com",
        role: "traveler",
      });

      expect(response.body.user).to.have.property("id");
      expect(response.body.user).to.have.property("name");
    });

    it("should return 401 for invalid password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "dejan@perk.com",
        password: "wrong-password",
      });

      expect(response.status).to.equal(401);
      expect(response.body).to.deep.equal({
        message: "Invalid email or password",
      });
    });

    it("should return 401 for unknown email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "unknown@perk.com",
        password: "Password123!",
      });

      expect(response.status).to.equal(401);
      expect(response.body).to.deep.equal({
        message: "Invalid email or password",
      });
    });

    it("should return 400 when email or password is missing", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "dejan@perk.com",
      });

      expect(response.status).to.equal(400);
      expect(response.body).to.deep.equal({
        message: "Email and password are required",
      });
    });
  });
});
