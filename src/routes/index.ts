import { Router } from "express";
import authRoutes from "./auth.routes.js";
import taskRoutes from "./task.routes.js";
import financeRoutes from "./finance.routes.js";
import logRoutes from "./log.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/finances", financeRoutes);
router.use("/logs", logRoutes);

export default router;
