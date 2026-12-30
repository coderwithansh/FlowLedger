import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

import {
  create,
  getMine,
  getById,
  getMembers,
  addMember,
  updateMember,
  removeMember,
} from "../controllers/workspace.controller";

const router = Router();

router.use(authenticate, rateLimiter("api"));

// Workspace routes
router.post("/", rateLimiter("write"), create);
router.get("/", getMine);
router.get("/:id", getById);

// Workspace member routes
router.get("/:id/members", getMembers);
router.post("/:id/members", rateLimiter("write"), addMember);
router.patch("/:id/members/:memberId", rateLimiter("write"), updateMember);
router.delete("/:id/members/:memberId", rateLimiter("write"), removeMember);

export default router;
