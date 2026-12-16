import express from "express";
import { type Request, type Response } from "express";

import helmet from "helmet";
import cors, { type CorsOptions } from "cors";

import passport from "passport";
import "./configs/passport";
import "./strategies/local-strategy";
import "./strategies/discord-strategy";

import expressSession from "express-session";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";

import { prisma } from "./lib/prisma";

import userRouter from "./routes/user.route";
import authRouter from "./routes/auth.route";
import adminRouter from "./routes/admin.route";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";

import { appEnv } from "./configs/env.app";
import { CustomError } from "./utils/CustomError";

const isProd = process.env.NODE_ENV === "production";

const app = express();

const allowedOrigins = ["http://localhost:5173", "http://localhost:3000"];
const corsOption: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new CustomError(`Origin ${origin} not allowed by CORS.`, 403));
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  credentials: true,
};

if (isProd) {
  app.set("trust proxy", 1);
}

const PORT = appEnv.PORT;
app.use(helmet());
app.use(express.json());
app.use(cors(corsOption));

app.use(
  expressSession({
    cookie: {
      httpOnly: true,
      secure: isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: isProd ? "none" : "lax",
    },
    secret: appEnv.COOKIE_SECRET,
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
  res.status(200).send({ ok: true, msg: "Welcome to the API!" });
});

// Catch unknown route
app.use(notFound);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
