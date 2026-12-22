// Classic ESP32 Dev Module. Normally open pushbutton: GPIO27 to GND.
const int button = 27;
int previous = HIGH, stable = HIGH;
uint32_t changed = 0, rawCount = 0, stableCount = 0;
bool report = false;

void setup() {
  Serial.begin(115200);
  pinMode(button, INPUT_PULLUP);
  Serial.println("ms,raw_falls,stable_presses");
}

void loop() {
  const int reading = digitalRead(button);
  const uint32_t now = millis();
  if (reading != previous) {
    previous = reading;
    changed = now;
    if (reading == LOW) ++rawCount;
    report = true;
  }
  if (reading != stable && now - changed >= 20) {
    stable = reading;
    if (stable == LOW) ++stableCount;
  }
  // Keep serial output outside the burst of edges.
  if (report && reading == HIGH && now - changed >= 100) {
    Serial.printf("%lu,%lu,%lu\n", (unsigned long)now,
                  (unsigned long)rawCount, (unsigned long)stableCount);
    report = false;
  }
  delayMicroseconds(100);
}
