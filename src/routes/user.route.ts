import express from "express";

import { requireAuth } from "../middlewares/users.middleware";
import {
  deleteUserProfile,
  getUserProfile,
} from "../controllers/users.controller";
import { updateUserProfile } from "../controllers/users.controller";

const userRouter = express.Router();

userRouter.use(requireAuth);

userRouter.get("/me", getUserProfile);

userRouter.patch("/me", updateUserProfile);

userRouter.delete("/me", deleteUserProfile);

export default userRouter;
