
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { rateLimiter } from "../middleware/rate-limit.middleware";

import {
  create,
  getAll,
  getSingle,
  update,
  remove,
} from "../controllers/project.controller";

const router = Router();

router.use(authenticate, rateLimiter("api"));

router.post("/", rateLimiter("write"), create);
router.get("/", getAll);
router.get("/:id", getSingle);
router.patch("/:id", rateLimiter("write"), update);
router.delete("/:id", rateLimiter("write"), remove);

export default router;
