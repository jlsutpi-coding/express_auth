import express, { type Request, type Response } from "express";

import { hashPassword } from "../util/helpers";

import { prisma } from "../lib/prisma";
import passport from "passport";
import "../strategies/discord-strategy";
import "../strategies/local-strategy";
import { validateRegisterUser } from "../util/authValidator";
import { Prisma } from "../../generated/prisma";

const authRouter = express.Router();

authRouter.post("/register", async (req: Request, res: Response) => {
  const validation = validateRegisterUser(req.body);

  if (!validation.success) {
    return res.status(400).json({ errors: validation.error });
  }

  const { password, username, displayName } = validation.data;

  try {
    const hashedPassword = await hashPassword(password);
    const createdUsers = await prisma.user.create({
      data: {
        username,
        displayName: displayName ?? null,
        password: hashedPassword,
      },
      select: { id: true, username: true, displayName: true },
    });

    return res.status(201).send({ msg: `User created: ${createdUsers.id}` });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).send({ msg: "Username already taken." });
    }
    console.error("Error creating user:", error);
    return res.status(500).send({ msg: "Internal server error." });
  }
});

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
