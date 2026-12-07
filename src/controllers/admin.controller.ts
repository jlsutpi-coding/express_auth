import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { validateUserRole } from "../validators/admin.validator";

// @desc get All User from Admin
// @route GET /api/admin/users
// @access Private(ADMIN)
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
// @access Private(ADMIN)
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

// @desc Promote/Demote a user (make ADMIN)
// @route /api/admin/users/:id/role
// @access Private(ADMIN)
export const updateUserRole = async (
  req: Request<{ id: string }, {}, { role: "ADMIN" | "USER" }>,
  res: Response,
) => {
  const { id } = req.params;

  const result = validateUserRole(req.body);

  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  const { role } = result.data;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      return res.status(404).json({ error: "User not found with given ID" });
    }
    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        role,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
      },
    });

    return res.status(200).json({
      msg: "Updated user role",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Updating role form admin", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

// @desc Delete user by ID
// @route /api/admin/users/:id
// @access private
export const deleteUserById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const currentUser = req.user as Express.User;
  const { id } = req.params;
  console.log(currentUser);
  // Self-delete guard
  if (currentUser.id === id) {
    return res
      .status(400)
      .json({ error: "You can not delete your own account" });
  }

  try {
    const targetUser = await prisma.user.findUnique({
      where: { id },
    });
    if (!targetUser) {
      return res.status(400).json({
        error: "User not found",
      });
    }

    if (targetUser.role === "ADMIN") {
      return res.status(403).json({
        error: "Cannot delete another admin",
      });
    }
    await prisma.user.delete({
      where: { id },
    });

    return res.status(200).json({
      msg: "User deleted successfully!",
    });
  } catch (error) {
    console.error("Deleting a user from ID", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
