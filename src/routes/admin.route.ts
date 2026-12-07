import express from "express";
import { requireAdmin } from "../middlewares/users.middleware";
import {
  deleteUserById,
  getAllUsers,
  getUserById,
  updateUserRole,
} from "../controllers/admin.controller";
import { validateUserId } from "../middlewares/admin.middleware";
const adminRouter = express.Router();

// All routes required Admin privileges
adminRouter.use(requireAdmin);

// 1. List all users
adminRouter.get("/users", getAllUsers);

// 2. Get a specific user by ID
adminRouter.get("/users/:id", validateUserId, getUserById);
export default adminRouter;

// 3. Promote/Demote a user (e.g., make them ADMIN)
adminRouter.patch("/users/:id/role", validateUserId, updateUserRole);

// 4. Delete a user
adminRouter.delete("/users/:id", validateUserId, deleteUserById);
