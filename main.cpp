#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>

// ================== CONFIG ==================
const char *ssid = "AAliPP";
const char *password = "titanicx";
const char *serverUrl = "http://192.168.137.1:300/messages"; // ganti ip server

// Pin Ultrasonik (ESP32-CAM safe pins)
#define TRIG_PIN 12
#define ECHO_PIN 13

// LED & Buzzer
#define LED_EMPTY 14 // LED 1 (tong kosong)
#define LED_FULL 15  // LED 2 (tong penuh)
#define BUZZER 2

// Threshold
#define DIST_THRESHOLD 30
#define HOLD_TIME 3000 // 3 detik
// =============================================

unsigned long startTime = 0;
bool objectDetected = false;
bool lastStateFull = false; // buat anti-spam request

float readDistance()
{
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // timeout 30ms
  float distance = duration * 0.034 / 2;
  return distance;
}

void sendPostRequest(const char *message)
{
  if (WiFi.status() == WL_CONNECTED)
  {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String body = String("{\"text\":\"") + message + "\"}";
    int httpResponseCode = http.POST(body);

    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);

    http.end();
  }
  else
  {
    Serial.println("WiFi not connected");
  }
}

void setup()
{
  Serial.begin(115200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  pinMode(LED_EMPTY, OUTPUT);
  pinMode(LED_FULL, OUTPUT);
  pinMode(BUZZER, OUTPUT);

  // connect WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  Serial.println("\nWiFi Connected!");
}

void loop()
{
  float distance = readDistance();
  Serial.print("Distance: ");
  Serial.println(distance);

  if (distance > 0 && distance < DIST_THRESHOLD)
  {
    if (!objectDetected)
    {
      objectDetected = true;
      startTime = millis();
    }
    if (millis() - startTime >= HOLD_TIME && !lastStateFull)
    {
      // Tong penuh
      digitalWrite(LED_FULL, HIGH);
      digitalWrite(LED_EMPTY, LOW);
      digitalWrite(BUZZER, HIGH);

      sendPostRequest("Tong sampah penuh");
      lastStateFull = true; // biar gak spam request
    }
  }
  else
  {
    if (objectDetected)
    {
      objectDetected = false;
      startTime = millis();
    }
    if (millis() - startTime >= HOLD_TIME && lastStateFull)
    {
      // Tong kosong
      digitalWrite(LED_EMPTY, HIGH);
      digitalWrite(LED_FULL, LOW);
      digitalWrite(BUZZER, LOW);

      sendPostRequest("Tong sampah kosong");
      lastStateFull = false;
    }
  }

  delay(200);
}
