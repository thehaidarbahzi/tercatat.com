import { Router } from "express";
import {
  create,
  getTask,
  listTasks,
  remove,
  update,
} from "../controllers/task.controller.js";
import { validateBody } from "../middleware/validate.js";
import { authRequired, requireAuth } from "../middleware/auth.js";
import { createTaskSchema, updateTaskSchema } from "../schemas/index.js";

const router = Router();

router.use(authRequired, requireAuth);

router.get("/", listTasks);
router.post("/", validateBody(createTaskSchema), create);
router.get("/:id", getTask);
router.patch("/:id", validateBody(updateTaskSchema), update);
router.delete("/:id", remove);

export default router;
