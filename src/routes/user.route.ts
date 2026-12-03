import express, { type Request, type Response } from "express";
import { GetUserValidationSchema } from "../schemas/validation.schema";

const userRouter = express.Router();

userRouter.get("/", (req: Request, res: Response) => {
  const filter = GetUserValidationSchema.safeParse(req.query);

  if (!filter.success) {
    return res
      .status(400)
      .send({ msg: "Invalid filter parameter", errors: filter.error.issues });
  }

  req.sessionStore.get(req.session.id, (err, sessionData) => {
    if (err) {
      console.error("Error retrieving session:", err);
      throw err;
    }
  });
  res.status(200).send({ msg: "User route is working!" });
});

userRouter.get(
  "",
  //   query("filter").isString().notEmpty(),
  (req: Request<{ filter: string }>, res: Response) => {
    const { filter } = req.query;

    // const results = validationResult(req);
    return res.status(200).send({ msg: `Filter applied: ${filter}` });
  },
);

export default userRouter;
