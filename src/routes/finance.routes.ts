import { Router } from "express";
import {
  create,
  getFinance,
  getSummary,
  listFinances,
  remove,
  update,
} from "../controllers/finance.controller.js";
import { validateBody } from "../middleware/validate.js";
import { authRequired, requireAuth } from "../middleware/auth.js";
import { createFinanceSchema, updateFinanceSchema } from "../schemas/index.js";

const router = Router();

router.use(authRequired, requireAuth);

router.get("/", listFinances);
router.post("/", validateBody(createFinanceSchema), create);
router.get("/summary", getSummary);
router.get("/:id", getFinance);
router.patch("/:id", validateBody(updateFinanceSchema), update);
router.delete("/:id", remove);

export default router;
