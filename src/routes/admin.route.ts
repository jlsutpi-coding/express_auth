import epxress from "express";
import { requireAdmin } from "../middlewares/users.middleware";
import { getAllUsers } from "../controllers/admin.controller";
const adminRouter = epxress.Router();

adminRouter.use(requireAdmin);

adminRouter.get("/users", getAllUsers);

export default adminRouter;
