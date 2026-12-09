import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { validateUserRole } from "../validators/admin.validator";
import { safeUserSelect } from "../types/user.select";

// @desc get All User from Admin
// @route GET /api/admin/users
// @access Private(ADMIN)
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const allUsers = await prisma.user.findMany({
      select: safeUserSelect,
    });
    return res
      .status(200)
      .json({ ok: true, msg: "Fetched all users", allUsers });
  } catch (error) {
    console.error("Error fetching all users from admin", error);
    return res.status(500).json({ ok: false, msg: "Internal server error" });
  }
};

// @desc Fetch one user by ID
// @route GET /api/admin/users/:id
// @access Private(ADMIN)
export const getUserById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: safeUserSelect,
    });

    if (!user) {
      return res.status(404).json({ ok: false, msg: "User not found." });
    }

    return res.status(200).json({
      ok: true,
      msg: "Fetched user by ID.",
      user,
    });
  } catch (error) {
    console.error("Error fetching user by ID from admin: ", error);
    return res.status(500).json({ ok: false, msg: "Internal server error" });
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

  if (!req.user) {
    return res.status(401).json({ ok: false, msg: "Unauthorized." });
  }

  if (req.user.id === id) {
    return res
      .status(400)
      .json({ ok: false, msg: "You cannot change your own role." });
  }

  const result = validateUserRole(req.body);

  if (!result.success) {
    return res
      .status(400)
      .json({ ok: false, msg: "Bad request.", errors: result.error });
  }

  const { role } = result.data;

  try {
    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return res.status(404).json({
        ok: false,
        msg: "User not found.",
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        role,
      },
      select: safeUserSelect,
    });

    return res.status(200).json({
      ok: true,
      msg: "Updated user role.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Updating role from admin", error);
    return res.status(500).json({
      ok: false,
      msg: "Internal server error",
    });
  }
};

// @desc Delete user by ID
// @route /api/admin/users/:id
// @access Private(Admin)
export const deleteUserById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const currentUser = req.user;
  if (!currentUser) {
    return res.status(401).json({ ok: false, msg: "Unauthorized." });
  }
  const { id } = req.params;
  // Self-delete guard
  if (currentUser.id === id) {
    return res
      .status(400)
      .json({ ok: false, msg: "You can not delete your own account." });
  }

  try {
    const targetUser = await prisma.user.findUnique({
      where: { id },
    });
    if (!targetUser) {
      return res.status(404).json({
        ok: false,
        msg: "User not found.",
      });
    }

    if (targetUser.role === "ADMIN") {
      return res.status(403).json({
        ok: false,
        msg: "Cannot delete another admin.",
      });
    }

    await prisma.user.delete({
      where: { id },
    });

    return res.status(200).json({
      ok: true,
      msg: "User deleted successfully!.",
    });
  } catch (error) {
    console.error("Deleting a user from ID", error);
    return res.status(500).json({ ok: false, msg: "Internal server error" });
  }
};
