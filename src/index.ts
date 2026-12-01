import express from "express";
import appRouter from "./routes";
import passport from "passport";
import "./strategies/local-strategy";

import expressSession from "express-session";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import { prisma } from "./lib/prisma";
import { env } from "./config/env";
const app = express();

const PORT = env.PORT;

app.use(express.json());

app.use(
  expressSession({
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
    secret: env.COOKIE_SECRET as string,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
    }),
  }),
);

app.use(passport.initialize());
app.use(passport.session());
app.post("/api/auth", passport.authenticate("local"), (req, res) => {
  res.status(200).send({ msg: "Authentication successful.", user: req.user });
});

app.get("/api/auth/status", (req, res) => {
  if (req.isAuthenticated()) {
    res.status(200).send({ msg: "User is authenticated.", user: req.user });
  } else {
    res.status(401).send({ msg: "User is not authenticated." });
  }
});

app.use(appRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
