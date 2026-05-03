import { Router } from "express";
import { getFlights, getFlightById } from "../controllers/flightsController";

const router: Router = Router();

router.get("/", getFlights);

router.get("/:id", getFlightById);

export default router;
