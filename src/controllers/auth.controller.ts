import { Prisma } from "../../generated/prisma";
import { prisma } from "../lib/prisma";
import { validateRegisterUser } from "../util/authValidator";
import { hashPassword } from "../util/helpers";
import type { Request, Response } from "express";

// @desc Register a new user
// @route POST /api/auth
// @access Public
export const registerUser = async (req: Request, res: Response) => {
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
};
