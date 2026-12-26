# Live data setup

1. Unzip over a copy of your project, delete `src/components/LevelChart.tsx` and `src/app/;w`, then `npm install`.
2. `npx vercel` (new project). On vercel.com, open it > Storage > connect your Upstash Redis
   (the same database as the alert site is fine).
3. Add the variables:
       npx vercel env add DEVICE_SECRET production   # used by both ESP32s
       npx vercel env add DASHBOARD_KEY production   # used by you to see requests
4. `npx vercel --prod`
5. Open `https://YOUR-DASHBOARD.vercel.app/?key=YOUR_DASHBOARD_KEY`
6. Put the URL and secrets into `river_station.ino` and `rescue_portal.ino`, then flash.
