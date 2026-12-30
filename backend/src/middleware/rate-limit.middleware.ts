
import type { RequestHandler } from "express";
import { getRateLimiters } from "../config/redis";

type LimitType = "register" | "login" | "api" | "write";

export function rateLimiter(type: LimitType): RequestHandler {
  return async (req, res, next) => {
    try {
      const limiters = getRateLimiters();

      // Authentication routes are limited by IP.
      // Authenticated routes are limited by user ID.
      const identifier =
        type === "register" || type === "login"
          ? `ip:${req.ip || "unknown"}`
          : `user:${req.user?.id || req.ip || "unknown"}`;

      const limiter = limiters[type];
      const result = await limiter.limit(identifier);

      res.setHeader("RateLimit-Limit", result.limit);
      res.setHeader("RateLimit-Remaining", result.remaining);
      res.setHeader(
        "RateLimit-Reset",
        Math.ceil(result.reset / 1000)
      );

      if (!result.success) {
        const retryAfter = Math.max(
          1,
          Math.ceil((result.reset - Date.now()) / 1000)
        );

        res.setHeader("Retry-After", retryAfter);

        res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later.",
          retryAfter,
        });

        return;
      }

      next();
    } catch (error) {
      console.error("Rate limiter error:", error);

      // Fail closed in production.
      if (process.env.NODE_ENV === "production") {
        res.status(503).json({
          success: false,
          message: "Security service temporarily unavailable.",
        });

        return;
      }

      // Allow local development without Redis credentials.
      next();
    }
  };
}
