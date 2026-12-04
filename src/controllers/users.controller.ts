import express, { type Request, type Response } from "express";
import { validateUpdateUserProfile } from "../util/userValidators";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";

// @desc Get user profile
// @route GET /api/users/profile
// @access Private (User)
export const getUserProfile = (req: Request, res: Response) => {
  const user = req.user;
  res.status(200).send({ msg: "User profile route is working!", user: user });
};

// @desc Update user profile
// @route PATCH /api/users/profile
// @access Private (User)
export const updateUserProfile = async (req: Request, res: Response) => {
  const validation = validateUpdateUserProfile(req.body);

  if (!validation.success) {
    return res.status(400).json({ error: validation.error });
  }

  if (!req.user) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  const { username, displayName } = validation.data;

  const updateData: { username?: string; displayName?: string } = {};
  if (username !== undefined) updateData.username = username;
  if (displayName !== undefined) updateData.displayName = displayName;

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ msg: "No fields to update" });
  }

  try {
    const updateUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: { id: true, username: true, displayName: true, role: true },
    });
    return res.status(200).json({ msg: "Profile updated", user: updateUser });
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ msg: "Username is already taken." });
    }
    console.error(error);
    return res.status(500).json({ msg: "Internal server error." });
  }
};

// @desc Delete user profile
// @route DELETE /api/users/profile
// @access Private (User)
export const deleteUserProfile = (req: Request, res: Response) => {};
