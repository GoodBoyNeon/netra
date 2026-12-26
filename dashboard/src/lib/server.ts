import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

export function hasKey(req: Request, secret: string | undefined) {
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}
