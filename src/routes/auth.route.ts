import express from "express";

import passport from "passport";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";
import {
  checkAuthStatus,
  discordLoginRedirect,
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/auth.controller";

const authRouter = express.Router();

authRouter.post("/register", registerUser);

authRouter.post("/login", passport.authenticate("local"), loginUser);

authRouter.get("/discord", passport.authenticate("discord"));

authRouter.get(
  "/discord/redirect",
  passport.authenticate("discord"),
  discordLoginRedirect,
);

authRouter.post("/logout", logoutUser);

authRouter.get("/status", checkAuthStatus);

export default authRouter;
