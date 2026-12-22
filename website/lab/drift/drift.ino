// 经典 ESP32。上电后每分钟打一行板子自己算的秒数，拿去和手机秒表比。
const uint32_t started = millis();
uint32_t next = 60000;

void setup() {
  Serial.begin(115200);
  Serial.println("START,0.000");
}

void loop() {
  if (millis() - started >= next) {
    Serial.printf("ELAPSED_S,%.3f\n", (millis() - started) / 1000.0);
    next += 60000;
  }
  delay(50);
}
