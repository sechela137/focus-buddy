#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// =========== Pin Definitions ============
#define SENSOR_PIN 34       // KY-039 analog signal pin (GPIO34)
#define BUZZER_PIN 27       // GPIO to drive buzzer / sound device (active HIGH)

// =========== Heart-rate Config ===========
#define HEART_RATE_THRESHOLD 2000    // Adjust after calibration (raw ADC units)
#define MIN_BEAT_INTERVAL 300        // Minimum ms between peaks
#define DATA_SEND_INTERVAL 500       // Notify app every 500 ms

// Expected “normal” pulse range (BPM)
#define EXPECTED_MIN_BPM 55
#define EXPECTED_MAX_BPM 110

// =========== GATT UUIDs (sync with app) ==========
#define FOCUSBUDDY_SERVICE_UUID       "12345678-1234-5678-1234-56789abcdef0"
#define FOCUSBUDDY_DATA_CHAR_UUID     "12345678-1234-5678-1234-56789abcdef1"
#define FOCUSBUDDY_COMMAND_CHAR_UUID  "12345678-1234-5678-1234-56789abcdef2"

BLECharacteristic *dataChar;     // notify
BLECharacteristic *commandChar;  // write

// Runtime vars
unsigned long lastSendTime = 0;
unsigned long lastPeakTime = 0;
float lastBpm = 0;
bool aboveThreshold = false;

String activeSchedule = "";          // Cached JSON‐string of current schedule
unsigned long scheduleEndEpoch = 0;   // Unix epoch ms when schedule ends (optional)

// Forward decl.
void processCommand(String json);

class CommandCallbacks : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *pCharacteristic) override {
    std::string value = pCharacteristic->getValue();
    if (!value.empty()) {
      String json = String(value.c_str());
      processCommand(json);
    }
  }
};

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);                 // 12-bit ADC (0-4095)
  analogSetPinAttenuation(SENSOR_PIN, ADC_11db); // Full 0-3.3 V range
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  BLEDevice::init("FocusBuddy ESP32");
  BLEServer *server = BLEDevice::createServer();

  BLEService *fbService = server->createService(FOCUSBUDDY_SERVICE_UUID);

  dataChar = fbService->createCharacteristic(
      FOCUSBUDDY_DATA_CHAR_UUID,
      BLECharacteristic::PROPERTY_NOTIFY);
  dataChar->addDescriptor(new BLE2902());

  commandChar = fbService->createCharacteristic(
      FOCUSBUDDY_COMMAND_CHAR_UUID,
      BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
  commandChar->setCallbacks(new CommandCallbacks());

  fbService->start();

  BLEAdvertising *advertising = BLEDevice::getAdvertising();
  advertising->addServiceUUID(FOCUSBUDDY_SERVICE_UUID);
  advertising->setScanResponse(false);
  advertising->setMinPreferred(0x06); // Functions that help with iPhone connections issue
  advertising->setMaxPreferred(0x12);
  BLEDevice::startAdvertising();
  Serial.println("FocusBuddy BLE Peripheral started, waiting for connection …");
}

// Simple helper to push JSON over the data characteristic
void notifyJson(const String &json) {
  dataChar->setValue(json.c_str());
  dataChar->notify();
}

void loop() {
  // ===== Schedule expiry check =====
  if (scheduleEndEpoch > 0 && millis() > scheduleEndEpoch) {
    activeSchedule = "";
    scheduleEndEpoch = 0;
  }

  // ===== Sensor Reading =====
  int raw = analogRead(SENSOR_PIN);
  float voltage = (raw / 4095.0) * 3.3;

  unsigned long now = millis();
  bool isPeak = false;

  // Basic rising-edge detection past threshold
  if (!aboveThreshold && raw > HEART_RATE_THRESHOLD) {
    aboveThreshold = true;
    unsigned long interval = now - lastPeakTime;
    if (interval > MIN_BEAT_INTERVAL) {
      lastBpm = 60000.0 / interval;
      lastPeakTime = now;
      isPeak = true;
    }
  } else if (aboveThreshold && raw < HEART_RATE_THRESHOLD) {
    aboveThreshold = false;
  }

  // ===== Distraction detection & buzzer control =====
  bool distracted = (lastBpm < EXPECTED_MIN_BPM || lastBpm > EXPECTED_MAX_BPM);
  digitalWrite(BUZZER_PIN, distracted ? HIGH : LOW);

  // ===== Transmit telemetry every DATA_SEND_INTERVAL =====
  if (now - lastSendTime >= DATA_SEND_INTERVAL) {
    String payload = "{";
    payload += "\"raw\":" + String(raw) + ",";
    payload += "\"voltage\":" + String(voltage, 3) + ",";
    payload += "\"bpm\":" + String(lastBpm, 1) + ",";
    payload += "\"distracted\":" + String(distracted ? "true" : "false") + ",";
    payload += "\"ts\":" + String(now) + "}";

    notifyJson(payload);
    lastSendTime = now;
  }

  delay(5); // Small delay for stability
}

// ===== Process commands from the mobile app =====
void processCommand(String json) {
  Serial.print("Received cmd: ");
  Serial.println(json);
  // Very lightweight JSON parsing (quick manual parse) to avoid full JSON lib
  if (json.indexOf("type\":\"schedule\"") > 0) {
    activeSchedule = json;
    // Expect payload contains an "end" field with ms offset or epoch
    int idx = json.indexOf("\"end\":");
    if (idx > 0) {
      int start = idx + 6;
      int endIdx = json.indexOf(',', start);
      if (endIdx < 0) endIdx = json.indexOf('}', start);
      if (endIdx > start) {
        unsigned long endValue = json.substring(start, endIdx).toInt();
        scheduleEndEpoch = endValue; // assuming already epoch or millis since boot
      }
    }
    Serial.println("Schedule cached in memory.");
  }
}
