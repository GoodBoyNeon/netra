import { Redis } from '@upstash/redis';
import webpush from 'web-push';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const secret = process.env.ALERT_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).end();

  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );

  const { title, body } = req.body || {};
  const payload = JSON.stringify({ title, body });
  const subs = Object.values((await redis.hgetall('subs')) || {});

  let sent = 0;
  await Promise.all(subs.map(async (sub) => {
    try {
      await webpush.sendNotification(sub, payload, { urgency: 'high', TTL: 600 });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await redis.hdel('subs', sub.endpoint);
      else console.error(e.statusCode, e.body);
    }
  }));

  res.status(200).json({ sent, total: subs.length });
}
