
import { Router } from "express";

import {
  register,
  login,
  me,
  updateProfile,
  changePassword,
} from "../controllers/auth.controller";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

// Public authentication endpoints.
router.post("/register", rateLimiter("register"), register);
router.post("/login", rateLimiter("login"), login);

// Authenticated user endpoints.
router.get("/me", authenticate, rateLimiter("api"), me);

router.patch(
  "/profile",
  authenticate,
  rateLimiter("write"),
  updateProfile
);

router.patch(
  "/change-password",
  authenticate,
  rateLimiter("write"),
  changePassword
);

export default router;
