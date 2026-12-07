import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";

// @desc get All User from Admin
// @route GET /api/admin/users
// @access Private(admin)
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const allUsers = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true },
    });
    return res.status(200).json({ msg: "get all user form admin", allUsers });
  } catch (error) {
    console.error("Error fetching all users form  admin: ", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};

// @desc Get one user by ID
// @route GET /api/admin/:id
// @access Private(admin)
export const getUserById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, role: true, email: true },
    });
    if (user) {
      return res.status(200).json({
        msg: "Get user by Id",
        user,
      });
    }

    return res.status(404).json({ error: "User not found" });
  } catch (error) {
    console.error("Error fetching user by ID from admin: ", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
