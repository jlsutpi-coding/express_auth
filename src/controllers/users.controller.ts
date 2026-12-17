import { type Request, type Response } from "express";
import {
  validateUpdateUserPassword,
  validateUpdateUserProfile,
} from "../validators/users.validator";
import { prisma } from "../lib/prisma";
import { comparePassword, hashPassword } from "../utils/helpers";
import { normalizeDisplayName } from "../utils/normalize";
import { safeUserSelect } from "../types/user.select";
import { CustomError } from "../utils/CustomError";
import { Prisma } from "../../generated/prisma";

// @desc Get user profile
// @route GET /api/users/profile
// @access Private (User)
export const getUserProfile = (req: Request, res: Response) => {
  if (!req.user) {
    throw new CustomError("Unauthorized.", 401);
  }
  const user = req.user;
  return res
    .status(200)
    .send({ ok: true, msg: "User profile route is working!", user: user });
};

// @desc Update user profile
// @route PATCH /api/users/profile
// @access Private (User)
export const updateUserProfile = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new CustomError("Unauthorized.", 401);
  }
  const validation = validateUpdateUserProfile(req.body);

  if (!validation.success) {
    throw new CustomError("Bad request.", 400, validation.error);
  }

  const { username, email, displayName } = validation.data;

  const updateData: {
    username?: string;
    email?: string | null;
    displayName?: string;
  } = {};
  // to not adjust the old displayName

  if (username !== undefined) updateData.username = username;
  if (email !== undefined) updateData.email = email;
  if (displayName !== undefined) {
    const fallbackName = req.user.displayName || req.user.username;
    updateData.displayName = normalizeDisplayName(displayName, fallbackName);
  }

  try {
    const updateUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: safeUserSelect,
    });
    return res
      .status(200)
      .json({ ok: true, msg: "Profile updated", user: updateUser });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new CustomError("Email or username is already in use.", 409);
    }
    console.error("Updating User profile data", error);
    throw new CustomError("Internal Server Error", 500);
  }
};

// @desc Update user password
// @route PATCH /api/users/password
// @access Private (User)
export const updatePassword = async (req: Request, res: Response) => {
  // 1. Validate the request body
  if (!req.user) {
    throw new CustomError("Unauthorized", 401);
  }

  // 2. Validate the request body
  const validation = validateUpdateUserPassword(req.body);
  if (!validation.success) {
    throw new CustomError("Bad request.", 400, validation.error);
  }
  // 3. Validate the request body Fetch the user from the database using the authenticated user's ID
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
  });
  if (!user) {
    throw new CustomError("User not found.", 404);
  }

  const { currentPassword, newPassword } = validation.data;

  // 4. Validate the current password and the new password
  // Only local accounts (with a password) need to prove the current password.
  // validate the current password
  if (user.passwordHash) {
    if (!currentPassword) {
      throw new CustomError("Current password is required.", 400);
    } else {
      // Compare the current password with the hashed password in the database
      const validPassword = await comparePassword(
        currentPassword,
        user.passwordHash,
      );

      if (!validPassword) {
        throw new CustomError("Current password is incorrect.", 400);
      }
    }
  }

  // 5. Hash the new password and update the user's password in the database
  const hashedNewPassword = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashedNewPassword },
  });

  return res
    .status(200)
    .json({ ok: true, msg: "Password changed successfully." });
};
