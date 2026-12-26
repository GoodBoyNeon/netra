import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ publicKey: process.env.VAPID_PUBLIC_KEY });
  }
  if (req.method !== 'POST') return res.status(405).end();

  const sub = req.body;
  if (!sub?.endpoint?.startsWith('https://') || !sub.keys) return res.status(400).end();

  await redis.hset('subs', { [sub.endpoint]: sub });
  res.status(201).end();
}
