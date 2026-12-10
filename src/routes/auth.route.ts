import express from "express";

import passport from "passport";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";

import "../strategies/google-strategy";
import {
  checkAuthStatus,
  discordLoginRedirect,
  googleLoginRedirect,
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

authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);
authRouter.get(
  "/google/redirect",
  passport.authenticate("google"),
  googleLoginRedirect,
);

authRouter.post("/logout", logoutUser);

authRouter.get("/status", checkAuthStatus);

export default authRouter;
