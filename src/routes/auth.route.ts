import express from "express";

import { rateLimit } from "express-rate-limit";

import passport from "passport";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";

import "../strategies/google-strategy";
import {
  checkAuthStatus,
  discordLoginRedirect,
  googleLoginRedirect,
  logoutUser,
  registerUser,
} from "../controllers/auth.controller";
import { loginLocalStrategy } from "../middlewares/localStrategy.middleware";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  standardHeaders: true, // Send modern RateLimit-* response headers
  legacyHeaders: false, // Optional to disable the X-RateLimit headers
  message: { ok: false, msg: "Too many requests. Please try again later." },
});

const authRouter = express.Router();

authRouter.post("/register", authLimiter, registerUser);

// authRouter.post("/login", passport.authenticate("local"), loginUser);
authRouter.post("/login", authLimiter, loginLocalStrategy);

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
