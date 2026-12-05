import express, { type Request, type Response } from "express";
import {
  validateUpdateUserPassword,
  validateUpdateUserProfile,
} from "../util/userValidators";
import { prisma } from "../lib/prisma";
import { comparePassword, hashPassword } from "../util/helpers";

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

// @desc Update user password
// @route PATCH /api/users/password
// @access Private (User)
export const updatePassword = async (req: Request, res: Response) => {
  const validatoin = validateUpdateUserPassword(req.body);

  if (!validatoin.success) {
    return res.status(400).json({ error: validatoin.error });
  }
  if (!req.user) {
    return res.status(401).json({ msg: "Unauthorized." });
  }

  // try {
  //   // Fetch the user from the database using the authenticated user's ID
  //   const user = await prisma.user.findUnique({
  //     where: { id: req.user.id },
  //   });
  //   if (!user) {
  //     return res.status(404).json({ msg: "User not found" });
  //   }
  //   if (user.password === null) {
  //     return res
  //       .status(400)
  //       .json({ msg: "User does not have a password set." });
  //   }

  //   const { currentPassword, newPassword } = validatoin.data;
  //   // validate the current password
  //   const validPassword = comparePassword(currentPassword, user.password);
  //   if (!validPassword) {
  //     return res.status(400).json({ msg: "Current password is incorrect." });
  //   }

  //   // Hash the new password
  //   const hashedNewPassword = await hashPassword(newPassword);

  //   await prisma.user.update({
  //     where: { id: user.id },
  //     data: { password: hashedNewPassword },
  //   });

  //   return res.status(200).json({ msg: "Password changed successfully." });
  // } catch (error) {
  //   console.log(error);
  //   return res.status(500).json({ msg: "Internal server error." });
  // }
};
