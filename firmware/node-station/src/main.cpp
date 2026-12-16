
#include <dummy.h>


#include <Arduino.h>
#include <DHT.h>

// Pin assignments
#define WATER_LEVEL_1 34
#define WATER_LEVEL_2 35
#define FLOW_SENSOR 27
#define DHT_PIN 4

// DHT22 setup
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

// Flow sensor variables
volatile unsigned long flowPulses = 0;
float flowRate = 0.0;
unsigned long oldTime = 0;

// Flow sensor pulse counter
void IRAM_ATTR countFlowPulse() {
  flowPulses++;
}

void setup() {
  Serial.begin(115200);

  pinMode(WATER_LEVEL_1, INPUT);
  pinMode(WATER_LEVEL_2, INPUT);
  pinMode(FLOW_SENSOR, INPUT_PULLUP);

  attachInterrupt(
    digitalPinToInterrupt(FLOW_SENSOR),
    countFlowPulse,
    FALLING
  );

  dht.begin();

  Serial.println("ESP32 Sensor System Started!");
  delay(2000);
}

void loop() {
  // Read water-level sensors
  int waterLevel1 = analogRead(WATER_LEVEL_1);
  int waterLevel2 = analogRead(WATER_LEVEL_2);

  // Read DHT22
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  // Calculate flow rate every second
  if (millis() - oldTime >= 1000) {
    noInterrupts();
    unsigned long pulses = flowPulses;
    flowPulses = 0;
    interrupts();

    // Approximate YF-S201 flow rate in litres/minute
    flowRate = pulses / 7.5;

    oldTime = millis();

    // Print readings
    Serial.println("-------------------------");

    Serial.print("Water Level 1: ");
    Serial.println(waterLevel1);

    Serial.print("Water Level 2: ");
    Serial.println(waterLevel2);

    Serial.print("Flow Rate: ");
    Serial.print(flowRate);
    Serial.println(" L/min");

    Serial.print("Temperature: ");
    if (isnan(temperature)) {
      Serial.println("DHT22 Error");
    } else {
      Serial.print(temperature);
      Serial.println(" °C");
    }

    Serial.print("Humidity: ");
    if (isnan(humidity)) {
      Serial.println("DHT22 Error");
    } else {
      Serial.print(humidity);
      Serial.println(" %");
    }
  }
}