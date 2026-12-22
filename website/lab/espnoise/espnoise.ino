// 经典 ESP32。GPIO34 悬空不接任何东西，只读 ADC 的抖动。
// 每一位取"这次读数比上次大还是小"，抵消 ADC 的固定偏置。
const int probe = 34;
uint32_t bits = 0, ones = 0, streak = 0, longest = 0;
int previous = 0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  previous = analogRead(probe);
  Serial.println("bits,one_ratio,longest_run");
}

void loop() {
  for (int i = 0; i < 1000; ++i) {
    int value = analogRead(probe);
    if (value != previous) {
      int bit = value > previous ? 1 : 0;
      previous = value;
      bits++;
      if (bit) {
        ones++;
        streak++;
        if (streak > longest) longest = streak;
      } else {
        streak = 0;
      }
    }
  }
  if (bits >= 1000) {
    Serial.printf("%lu,%.3f,%lu\n", (unsigned long)bits,
                  (double)ones / bits, (unsigned long)longest);
    bits = ones = longest = streak = 0;
  }
  delay(200);
}
