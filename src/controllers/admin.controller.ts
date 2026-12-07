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
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" });
  }
};
