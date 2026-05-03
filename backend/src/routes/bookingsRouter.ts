import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  createBooking,
  getMyBookings,
} from "../controllers/bookingsController";

const router: Router = Router();

router.use(authMiddleware);

router.post("/", createBooking);

router.get("/me", getMyBookings);

export default router;
