# Netra flood alert (web push)

## Deploy
1. `npm install`, then `npx web-push generate-vapid-keys`
2. Push to GitHub and import the repo on Vercel.
3. In the Vercel project, add **Upstash Redis** (free plan) from Storage / Marketplace.
4. Add environment variables:
   - `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (from step 1)
   - `VAPID_SUBJECT` = `mailto:your@email.com`
   - `ALERT_SECRET` = any long random string
5. Redeploy, open the site on a phone, tap **Enable alerts**.

iPhone: Safari > Share > Add to Home Screen, then open from there.

## Send a test alert
    curl -X POST https://YOUR-SITE.vercel.app/api/alert \
      -H "Authorization: Bearer YOUR_SECRET" \
      -H "Content-Type: application/json" \
      -d '{"title":"Flood alert","body":"River rising. Move to higher ground."}'

## From the ESP32 (Arduino)
    #include <WiFiClientSecure.h>
    #include <HTTPClient.h>

    void sendAlert() {               // WiFi must already be connected
      WiFiClientSecure client;
      client.setInsecure();          // skips certificate check: demo only
      HTTPClient http;
      http.begin(client, "https://YOUR-SITE.vercel.app/api/alert");
      http.addHeader("Authorization", "Bearer YOUR_SECRET");
      http.addHeader("Content-Type", "application/json");
      Serial.println(http.POST("{\"title\":\"Flood alert\",\"body\":\"River rising.\"}"));
      http.end();
    }

Call it once when the state changes to "flood", not on every loop.
Keep the real secret out of Git.
