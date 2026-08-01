import { Router } from "express";
import { listLogs } from "../controllers/log.controller.js";
import { authRequired, requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(authRequired, requireAuth);

router.get("/", listLogs);

export default router;
