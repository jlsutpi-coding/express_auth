import { type Request, type Response } from "express";
import {
  validateUpdateUserPassword,
  validateUpdateUserProfile,
} from "../validators/users.validator";
import { prisma } from "../lib/prisma";
import { comparePassword, hashPassword } from "../utils/helpers";
import { normalizeDisplayName } from "../utils/normalize";

// @desc Get user profile
// @route GET /api/users/profile
// @access Private (User)
export const getUserProfile = (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ ok: false, msg: "Unauthorized." });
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
    return res.status(401).json({ ok: false, msg: "Unauthorized" });
  }
  const validation = validateUpdateUserProfile(req.body);

  if (!validation.success) {
    return res
      .status(400)
      .json({ ok: false, msg: "Bad request.", error: validation.error });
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
      select: {
        id: true,
        username: true,
        role: true,
        email: true,
        displayName: true,
        updatedAt: true,
      },
    });
    return res
      .status(200)
      .json({ ok: true, msg: "Profile updated", user: updateUser });
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ ok: false, msg: "Bad request." });
    }
    console.error("Updating User profile data", error);
    return res.status(500).json({ ok: false, msg: "Internal server error." });
  }
};

// @desc Update user password
// @route PATCH /api/users/password
// @access Private (User)
export const updatePassword = async (req: Request, res: Response) => {
  const validation = validateUpdateUserPassword(req.body);

  if (!req.user) {
    return res.status(401).json({ ok: false, msg: "Unauthorized." });
  }

  if (!validation.success) {
    return res
      .status(400)
      .json({ ok: false, msg: "Bad request.", error: validation.error });
  }

  try {
    // Fetch the user from the database using the authenticated user's ID
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });
    if (!user) {
      return res.status(404).json({ ok: false, msg: "User not found." });
    }
    if (user.passwordHash === null) {
      return res.status(400).json({ ok: false, msg: "Bad request." });
    }

    const { currentPassword, newPassword } = validation.data;
    // validate the current password
    const validPassword = await comparePassword(
      currentPassword,
      user.passwordHash,
    );
    if (!validPassword) {
      return res.status(400).json({ ok: false, msg: "Bad request." });
    }

    // Hash the new password
    const hashedNewPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedNewPassword },
    });

    return res
      .status(200)
      .json({ ok: true, msg: "Password changed successfully." });
  } catch (error) {
    console.error("Updating password error", error);
    return res.status(500).json({ ok: false, msg: "Internal server error." });
  }
};
