import { hasKey, redis } from "@/lib/server";

// Sensor ESP32 -> dashboard
export async function POST(req: Request) {
  if (!hasKey(req, process.env.DEVICE_SECRET))
    return new Response(null, { status: 401 });

  const b = await req.json().catch(() => null);
  if (![b?.level1, b?.level2, b?.flow].every(Number.isFinite)) {
    return new Response(null, { status: 400 });
  }

  const reading = {
    t: Date.now(),
    level1: b.level1,
    level2: b.level2,
    flow: b.flow,
    flood: b.flood === true,
  };
  await redis.lpush("readings", reading);
  await redis.ltrim("readings", 0, 119);
  return new Response(null, { status: 201 });
}
