import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

import {
  create,
  getMine,
  getById,
  getMembers,
  getAvailableUsers,
  addMember,
  updateMember,
  assignMemberManager,
  removeMember,
  update,
  remove,
} from "../controllers/workspace.controller";

const router = Router();

router.use(authenticate, rateLimiter("api"));

// Workspace routes
router.post("/", rateLimiter("write"), create);
router.get("/", getMine);
router.get("/:id", getById);
router.patch("/:id", rateLimiter("write"), update);
router.delete("/:id", rateLimiter("write"), remove);

// Workspace member routes
router.get("/:id/members", getMembers);
router.get("/:id/available-users", getAvailableUsers);
router.post("/:id/members", rateLimiter("write"), addMember);
router.patch("/:id/members/:memberId", rateLimiter("write"), updateMember);
router.patch("/:id/members/:memberId/manager",rateLimiter("write"),assignMemberManager);
router.delete("/:id/members/:memberId", rateLimiter("write"), removeMember);

export default router;
