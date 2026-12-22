// Classic ESP32. Two separate normally open pushbuttons to GND.
const int pins[] = {26, 27};
bool ready = false, seen[2] = {};
uint32_t releasedAt = 0, firstAt = 0, stamp[2];

void setup() {
  Serial.begin(115200);
  for (int pin : pins) pinMode(pin, INPUT_PULLUP);
}

void loop() {
  bool down[] = {digitalRead(pins[0]) == LOW, digitalRead(pins[1]) == LOW};
  const uint32_t now = millis();
  if (!ready) {
    if (down[0] || down[1]) releasedAt = now;
    else if (now - releasedAt >= 500) {
      ready = true;
      seen[0] = seen[1] = false;
      Serial.println("READY");
    }
    return;
  }
  for (int i = 0; i < 2; ++i) {
    if (down[i] && !seen[i]) {
      if (!seen[1-i]) firstAt = now;
      seen[i] = true;
      stamp[i] = now;
    }
  }
  if (!seen[0] && !seen[1]) return;
  if (now - firstAt > 1500) Serial.println("TIMEOUT");
  else if (seen[0] && seen[1]) {
    Serial.printf("B-A_ms,%ld\n", (long)(int32_t)(stamp[1] - stamp[0]));
  } else return;
  ready = false;
  releasedAt = now;
}
