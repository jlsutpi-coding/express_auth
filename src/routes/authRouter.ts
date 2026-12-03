import express from "express";

import passport from "passport";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";
import { registerUser } from "../controllers/auth.controller";

const authRouter = express.Router();

authRouter.post("/register", registerUser);

authRouter.post("/login", passport.authenticate("local"), (req, res) => {
  return res
    .status(200)
    .send({ msg: "Authentication successful.", user: req.user });
});

authRouter.get("/discord", passport.authenticate("discord"));
authRouter.get(
  "/discord/redirect",
  passport.authenticate("discord"),
  (req, res) => {
    return res
      .status(200)
      .send({ msg: "Discord authentication successful.", user: req.user });
  },
);

authRouter.post("/logout", (req, res) => {
  if (!req.user) {
    return res.status(401).send({ msg: "User is not authenticated." });
  }
  req.logout((err) => {
    if (err) {
      return res.status(500).send({ msg: "Error occurred while logging out." });
    }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).send({ msg: "Error destroying session." });
      }
      res.clearCookie("connect.sid");
      return res.status(200).send({ msg: "User logged out successfully." });
    });
  });
});

authRouter.get("/status", (req, res) => {
  if (req.isAuthenticated()) {
    res.status(200).send({ msg: "User is authenticated.", user: req.user });
  } else {
    res.status(401).send({ msg: "User is not authenticated." });
  }
});

export default authRouter;
