import { Router } from "express";
import { magicLogin, getProfile } from "../controllers/auth.controller.js";
import { validateBody } from "../middleware/validate.js";
import { authRequired, requireAuth } from "../middleware/auth.js";
import { magicLoginSchema } from "../schemas/index.js";

const router = Router();

router.post("/magic-login", validateBody(magicLoginSchema), magicLogin);
router.get("/me", authRequired, requireAuth, getProfile);

export default router;
