import express from "express";

import { requireAuth } from "../middlewares/users.middleware";
import {
  getUserProfile,
  updatePassword,
} from "../controllers/users.controller";

import { updateUserProfile } from "../controllers/users.controller";

const userRouter = express.Router();

userRouter.use(requireAuth);

userRouter.get("/profile", getUserProfile);

userRouter.patch("/profile", updateUserProfile);

userRouter.patch("/password", updatePassword);

export default userRouter;
