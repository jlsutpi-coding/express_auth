import { Prisma } from "../../generated/prisma";
import { prisma } from "../lib/prisma";
import { hashPassword } from "../utils/helpers";
import type { Request, Response } from "express";
import { validateRegisterUser } from "../validators/auth.validator";
import {
  normalizeDisplayName,
  normalizeEmail,
  normalizeIdentifier,
} from "../utils/normalize";
import { safeUserSelect } from "../types/user.select";

// @desc Register a new user
// @route POST /api/auth
// @access Public
export const registerUser = async (req: Request, res: Response) => {
  // 1. validate the data
  const validation = validateRegisterUser(req.body);

  if (!validation.success) {
    return res.status(400).json({
      ok: false,
      msg: "Bad request",
      errors: validation.error,
    });
  }

  // 2. Normalize fields before storing
  const { password, username, email, displayName } = validation.data;

  const normalizedName = normalizeIdentifier(username);
  const normalizedEmail = normalizeEmail(email);
  const normalizedDisplayName = normalizeDisplayName(
    displayName,
    normalizedName,
  );

  try {
    // 3.Hash password and create user in Mysql
    const hashedPassword = await hashPassword(password);

    const createdUser = await prisma.user.create({
      data: {
        username: normalizedName,
        email: normalizedEmail,
        passwordHash: hashedPassword,
        displayName: normalizedDisplayName,
      },
      select: safeUserSelect,
    });

    return res
      .status(201)
      .json({ ok: true, msg: `User created: ${createdUser.id}` });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res
        .status(409)
        .json({ ok: false, msg: "Username or email already taken." });
    }
    console.error("Error creating user:", error);
    return res.status(500).json({ ok: false, msg: "Internal server error." });
  }
};

// @desc Handle user login
// @route POST /api/auth/login
// @access Public
export const loginUser = (req: Request, res: Response) => {
  return res
    .status(200)
    .json({ ok: true, msg: "Authentication successful.", user: req.user });
};

// @desc Handle Discord login redirect
// @route GET /api/auth/discord/redirect
// @access Public
export const discordLoginRedirect = (req: Request, res: Response) => {
  return res.status(200).json({
    ok: true,
    msg: "Discord authentication successful.",
    user: req.user,
  });
};

// @desc Check authentication status
// @route GET /api/auth/status
// @access Public
export const checkAuthStatus = (req: Request, res: Response) => {
  if (req.isAuthenticated()) {
    return res.status(200).json({
      ok: true,
      msg: "User is authenticated.",
      user: req.user,
    });
  } else {
    return res
      .status(401)
      .json({ ok: false, msg: "User is not authenticated." });
  }
};

// @desc Handle user logout
// @route POST /api/auth/logout
// @access Public
export const logoutUser = (req: Request, res: Response) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ ok: false, msg: "User is not authenticated." });
  }
  req.logout((err) => {
    if (err) {
      return res.status(500).json({
        ok: false,
        msg: "Error occurred while logging out.",
      });
    }
    req.session.destroy((err) => {
      if (err) {
        return res
          .status(500)
          .json({ ok: false, msg: "Error destroying session." });
      }
      res.clearCookie("connect.sid");
      return res
        .status(200)
        .json({ ok: true, msg: "User logged out successfully." });
    });
  });
};
