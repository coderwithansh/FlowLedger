
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

import { getAll } from "../controllers/activity.controller";

const router = Router();

router.use(authenticate, rateLimiter("api"));

router.get("/", getAll);

export default router;
