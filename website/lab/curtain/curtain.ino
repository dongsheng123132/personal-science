// Classic ESP32. 3V3 -- LDR -- GPIO34 -- 10 kOhm -- GND.
void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Serial.println("ms,raw_adc");
}

void loop() {
  int value = analogRead(34);
  Serial.printf("%lu,%d\n", (unsigned long)millis(), value);
  delay(1000);
}
