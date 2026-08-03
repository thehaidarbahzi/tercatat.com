import { Router } from "express";
import { magicLogin, getProfile, requestMagicLink } from "../controllers/auth.controller.js";
import { validateBody } from "../middleware/validate.js";
import { authRequired, requireAuth } from "../middleware/auth.js";
import { magicLoginSchema, requestMagicLinkSchema } from "../schemas/index.js";

const router = Router();

router.post("/request-magic-link", validateBody(requestMagicLinkSchema), requestMagicLink);
router.post("/magic-login", validateBody(magicLoginSchema), magicLogin);
router.get("/me", authRequired, requireAuth, getProfile);

export default router;
