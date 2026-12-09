import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { validateUserRole } from "../validators/admin.validator";
import { safeUserSelect } from "../types/user.select";
import { CustomError } from "../utils/CustomError";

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
    throw new CustomError("Internal Server Error", 500);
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
      throw new CustomError("User not found", 404);
    }

    return res.status(200).json({
      ok: true,
      msg: "Fetched user by ID.",
      user,
    });
  } catch (error) {
    console.error("Error fetching user by ID from admin: ", error);
    throw new CustomError("Internal Server Error", 500);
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
    throw new CustomError("Unauthorized.", 401);
  }

  if (req.user.id === id) {
    throw new CustomError("You cannot change your own role.", 400);
  }

  const result = validateUserRole(req.body);

  if (!result.success) {
    throw new CustomError("Bad request.", 400, result.error);
  }

  const { role } = result.data;

  try {
    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      throw new CustomError("User not found.", 404);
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

    throw new CustomError("Internal Server Error", 500);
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
    throw new CustomError("Unauthorized.", 401);
  }
  const { id } = req.params;
  // Self-delete guard
  if (currentUser.id === id) {
    throw new CustomError("You cannot delete your own account.", 400);
  }

  try {
    const targetUser = await prisma.user.findUnique({
      where: { id },
    });
    if (!targetUser) {
      throw new CustomError("User not found.", 404);
    }

    if (targetUser.role === "ADMIN") {
      throw new CustomError("You cannot delete another admin.", 403);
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
    throw new CustomError("Internal Server Error", 500);
  }
};
