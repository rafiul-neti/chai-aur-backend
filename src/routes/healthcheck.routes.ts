import { Router } from "express";
import { healthcheck } from "../controllers/health-check.controller";

const router = Router();

router.route("/").get(healthcheck);

export const healthcheckRoutes = router;
