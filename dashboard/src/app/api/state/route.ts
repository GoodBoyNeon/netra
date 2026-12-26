import { hasKey, redis } from "@/lib/server";
import type { DashboardState, EvacuationRequest, Reading } from "@/lib/types";

export async function GET(req: Request) {
  // Requests hold phone numbers, so they need the dashboard key
  const authorized = hasKey(req, process.env.DASHBOARD_KEY);

  const [readings, requests] = await Promise.all([
    redis.lrange<Reading>("readings", 0, 119),
    authorized ? redis.hgetall<Record<string, EvacuationRequest>>("requests") : null,
  ]);

  const state: DashboardState = {
    now: Date.now(),
    authorized,
    readings: readings.reverse(),
    requests: Object.values(requests ?? {}).map((r) => ({ ...r, token: undefined })).sort((a, b) => b.createdAt - a.createdAt),
  };
  return Response.json(state);
}
