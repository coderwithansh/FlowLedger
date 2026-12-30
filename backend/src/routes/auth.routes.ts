
import { Router } from "express";

import {
  register,
  login,
  me,
} from "../controllers/auth.controller";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

// Separate rate limits for authentication endpoints.
router.post("/register", rateLimiter("register"), register);
router.post("/login", rateLimiter("login"), login);

// Authenticated user endpoint.
router.get("/me", authenticate, rateLimiter("api"), me);

export default router;
