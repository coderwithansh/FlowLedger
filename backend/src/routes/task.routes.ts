
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

import {
  create,
  getAll,
  getSingle,
  update,
  assign,
  remove,
} from "../controllers/task.controller";

const router = Router();

router.use(authenticate, rateLimiter("api"));

router.post("/", rateLimiter("write"), create);
router.get("/", getAll);
router.get("/:id", getSingle);
router.patch("/:id", rateLimiter("write"), update);
router.patch("/:id/assign", rateLimiter("write"), assign);
router.delete("/:id", rateLimiter("write"), remove);

export default router;
