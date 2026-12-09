import express from "express";
import { type Request, type Response, type NextFunction } from "express";

import passport from "passport";
import "./config/passport";
import "./strategies/local-strategy";
import "./strategies/discord-strategy";

import expressSession from "express-session";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";

import { prisma } from "./lib/prisma";
import { env } from "./config/env";

import userRouter from "./routes/user.route";
import authRouter from "./routes/auth.route";
import adminRouter from "./routes/admin.route";

const app = express();

const PORT = env.PORT;

app.use(express.json());

app.use(
  expressSession({
    cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
    secret: env.COOKIE_SECRET,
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

app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).send({ msg: "Welcome to the API!" });
});

// Catch unknown route
app.use((req: Request, res: Response) => {
  res.status(404).json({
    ok: false,
    msg: `Cannot find the ${req.originalUrl} on the server.`,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
