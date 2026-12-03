import { Router } from "express";
import { registerUserController } from "../controllers/user.controller.ts";

const router = Router();

router.route("/register").post(registerUserController);

export const UserRoutes = router;
