import { Router } from "express";
import {
  loginUserController,
  logoutUserController,
  refreshAccessTokenController,
  registerUserController,
} from "../controllers/user.controller.ts";
import { verifyJwt } from "../middlewares/auth.middleware.ts";
import { upload } from "../middlewares/multer.middleware.ts";

const router = Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUserController,
);

router.route("/login").post(loginUserController);

// secure routes
router.route("/logout").post(verifyJwt, logoutUserController);
router.route("/refresh-token").post(refreshAccessTokenController);

export const UserRoutes = router;
