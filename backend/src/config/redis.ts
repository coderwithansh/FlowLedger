
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

let limiters:
  | {
      register: Ratelimit;
      login: Ratelimit;
      api: Ratelimit;
      write: Ratelimit;
    }
  | undefined;

export function getRateLimiters() {
  if (limiters) {
    return limiters;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error("Upstash Redis environment variables are missing.");
  }

  const redis = new Redis({ url, token });

  limiters = {
    register: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "flowledger:ratelimit:register",
    }),

    login: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "flowledger:ratelimit:login",
    }),

    api: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, "1 m"),
      prefix: "flowledger:ratelimit:api",
    }),

    write: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 m"),
      prefix: "flowledger:ratelimit:write",
    }),
  };

  return limiters;
}
