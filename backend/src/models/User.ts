import { DateTime } from "luxon";
import { ObjectId } from "mongodb";

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: "traveler" | "approver";
  createdAt: DateTime;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: "traveler" | "approver";
}
