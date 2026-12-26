import { hasKey, redis } from "@/lib/server";
import type { EvacuationRequest } from "@/lib/types";

// Rescue portal ESP32 -> dashboard: a new help request
export async function POST(req: Request) {
  if (!hasKey(req, process.env.DEVICE_SECRET)) return new Response(null, { status: 401 });

  const b = await req.json().catch(() => null);
  const station = String(b?.station ?? "").trim().slice(0, 40);
  const ip = String(b?.ip ?? "").slice(0, 45);
  const token = String(b?.token ?? "");
  if (!station || !/^[0-9a-f]{8}$/.test(token)) return new Response(null, { status: 400 });

  const id = await redis.incr("request-id");
  const request: EvacuationRequest = {
    id, location: station, ip, token, createdAt: Date.now(), status: "Pending",
  };
  await redis.hset("requests", { [id]: request });
  return Response.json({ id }, { status: 201 });
}

// Rescue portal: phone number added afterwards
export async function PUT(req: Request) {
  if (!hasKey(req, process.env.DEVICE_SECRET)) return new Response(null, { status: 401 });

  const b = await req.json().catch(() => null);
  const contact = String(b?.contact ?? "");
  if (!Number.isInteger(b?.id) || !/^\+?\d{7,15}$/.test(contact)) {
    return new Response(null, { status: 400 });
  }
  const current = await redis.hget<EvacuationRequest>("requests", String(b.id));
  if (!current || current.token !== b.token) return new Response(null, { status: 404 });
  await redis.hset("requests", { [b.id]: { ...current, contact } });
  return new Response(null, { status: 204 });
}

// Dashboard status buttons
export async function PATCH(req: Request) {
  if (!hasKey(req, process.env.DASHBOARD_KEY)) return new Response(null, { status: 401 });

  const b = await req.json().catch(() => null);
  if (!Number.isInteger(b?.id) || !["Dispatched", "Resolved"].includes(b.status)) {
    return new Response(null, { status: 400 });
  }
  const current = await redis.hget<EvacuationRequest>("requests", String(b.id));
  if (!current) return new Response(null, { status: 404 });
  await redis.hset("requests", { [b.id]: { ...current, status: b.status } });
  return new Response(null, { status: 204 });
}
