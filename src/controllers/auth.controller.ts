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

// @desc Handle user login
// @route POST /api/auth/login
// @access Public
export const loginUser = (req: Request, res: Response) => {
  return res
    .status(200)
    .send({ msg: "Authentication successful.", user: req.user });
};

// @desc Handle Discord login redirect
// @route GET /api/auth/discord/redirect
// @access Public
export const discordLoginRedirect = (req: Request, res: Response) => {
  return res
    .status(200)
    .send({ msg: "Discord authentication successful.", user: req.user });
};

// @desc Check authentication status
// @route GET /api/auth/status
// @access Public
export const checkAuthStatus = (req: Request, res: Response) => {
  if (req.isAuthenticated()) {
    res.status(200).send({ msg: "User is authenticated.", user: req.user });
  } else {
    res.status(401).send({ msg: "User is not authenticated." });
  }
};

// @desc Handle user logout
// @route POST /api/auth/logout
// @access Public
export const logoutUser = (req: Request, res: Response) => {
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
};
