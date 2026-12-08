#include <Arduino.h>
#include <WiFi.h>
#include <DNSServer.h>
#include <LittleFS.h>
#include <ESPAsyncWebServer.h>

static const char* AP_SSID = "CLICK FOR RESCUE ! FLOOD ALERT";   // open network, no password
static const uint8_t AP_CHANNEL = 1;
static const uint8_t AP_MAX_CLIENTS = 8;
static const IPAddress AP_IP(192, 168, 4, 1);
static const IPAddress AP_MASK(255, 255, 255, 0);
static const byte DNS_PORT = 53;
static const char* NODE_ID = "portal-01";    // which hotspot this is (fixed location)

DNSServer dns;
AsyncWebServer server(80);

// URLs that phones/laptops hit to check "is there internet?".
// Answering them with a redirect is what makes the portal pop up by itself.
static const char* CHECK_URLS[] = {
    "/generate_204",               // Android
    "/gen_204",                    // Android (older)
    "/hotspot-detect.html",        // Apple
    "/library/test/success.html",  // Apple (older)
    "/connecttest.txt",            // Windows
    "/ncsi.txt",                   // Windows
    "/redirect",                   // Windows
    "/canonical.html",             // Firefox
    "/success.txt",                // Firefox
};

static void redirectToPortal(AsyncWebServerRequest* req) {
  req->redirect("http://192.168.4.1/");
}

// Keep only digits and '+', max 15 chars
static String cleanPhone(const String& s) {
  String out;
  for (size_t i = 0; i < s.length() && out.length() < 15; i++) {
    char c = s[i];
    if (isdigit((unsigned char)c) || c == '+') out += c;
  }
  return out;
}

static void onWifiEvent(WiFiEvent_t event, WiFiEventInfo_t info) {
  if (event == ARDUINO_EVENT_WIFI_AP_STACONNECTED) {
    Serial.printf("[ap] client joined, now %d connected\n", WiFi.softAPgetStationNum());
  } else if (event == ARDUINO_EVENT_WIFI_AP_STADISCONNECTED) {
    Serial.printf("[ap] client left, now %d connected\n", WiFi.softAPgetStationNum());
  }
}

void setup() {
  Serial.begin(115200);
  delay(200);

  if (!LittleFS.begin(true)) {
    Serial.println("[fs] LittleFS mount failed");
  }

  WiFi.onEvent(onWifiEvent);
  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(AP_IP, AP_IP, AP_MASK);
  WiFi.softAP(AP_SSID, nullptr, AP_CHANNEL, 0, AP_MAX_CLIENTS);
  Serial.printf("[ap] \"%s\" up at %s\n", AP_SSID, WiFi.softAPIP().toString().c_str());

  // Every hostname resolves to us
  dns.start(DNS_PORT, "*", AP_IP);

  // The actual page
  server.on("/", HTTP_GET, [](AsyncWebServerRequest* req) {
    req->send(LittleFS, "/index.html", "text/html");
  });

  // Help button tapped: create a request, return its id right away
  server.on("/help", HTTP_POST, [](AsyncWebServerRequest* req) {
    char id[9];
    snprintf(id, sizeof(id), "%08x", (unsigned)esp_random());
    Serial.printf("[help] NEW id=%s node=%s from=%s\n", id, NODE_ID,
                  req->client()->remoteIP().toString().c_str());
    req->send(200, "application/json", String("{\"id\":\"") + id + "\"}");
  });

  // Optional extras for an existing request: location, location error, phone
  server.on("/help/update", HTTP_POST, [](AsyncWebServerRequest* req) {
    auto get = [req](const char* k) -> String {
      return req->hasParam(k, true) ? req->getParam(k, true)->value() : String();
    };
    String id = get("id");
    if (id.length() == 0) {
      req->send(400, "text/plain", "missing id");
      return;
    }
    Serial.printf("[help] UPDATE id=%s", id.c_str());
    if (req->hasParam("lat", true)) {
      Serial.printf(" lat=%s lng=%s acc=%sm", get("lat").c_str(), get("lng").c_str(),
                    get("acc").c_str());
    }
    if (req->hasParam("err", true)) Serial.printf(" locerr=%s", get("err").c_str());
    if (req->hasParam("phone", true)) {
      Serial.printf(" phone=%s", cleanPhone(get("phone")).c_str());
    }
    Serial.println();
    req->send(200, "application/json", "{\"ok\":true}");
  });

  // Connectivity checks -> portal
  for (const char* url : CHECK_URLS) {
    server.on(url, HTTP_ANY, redirectToPortal);
  }

  // Anything else (any domain, any path) -> portal
  server.onNotFound(redirectToPortal);

  server.begin();
  Serial.println("[http] server started");
}

void loop() {
  dns.processNextRequest();
}
