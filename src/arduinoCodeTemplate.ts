export const ARDUINO_SOURCE_CODE = `/*
 * ============================================================
 *  SMART HOME IoT - ESP8266/ESP32
 *  Kontrol Relay + Sensor DHT + Telegram Bot + Web Interface
 * ============================================================
 *  Hardware  : NodeMCU ESP8266 / ESP32
 *  Relay     : 4 Channel 5V DC
 *  Sensor    : DHT11 / DHT22
 *  Fitur     :
 *    - Kontrol 4 relay via Telegram (teks & suara)
 *    - Baca suhu & kelembaban DHT
 *    - Web interface monitoring & kontrol
 *    - Notifikasi Telegram saat ON/OFF
 *    - Variasi lampu 1 & 2 (efek bergilir)
 * ============================================================
 *  Library yang dibutuhkan (Arduino Library Manager):
 *    - UniversalTelegramBot by Brian Lough
 *    - ArduinoJson (v6.x)
 *    - DHT sensor library by Adafruit
 *    - WiFiClientSecure (built-in ESP8266/ESP32)
 * ============================================================
 */

// ─── Pilih board ─────────────────────────────────────────────
// Uncomment salah satu sesuai board yang digunakan:
//#define BOARD_ESP8266   // ESP8266 / NodeMCU
#define BOARD_ESP32  // ESP32

// ─── Include Library ─────────────────────────────────────────
#ifdef BOARD_ESP8266
  #include <ESP8266WiFi.h>
  #include <ESP8266WebServer.h>
  #include <WiFiClientSecure.h>
  ESP8266WebServer server(80);
#else
  #include <WiFi.h>
  #include <WebServer.h>
  #include <WiFiClientSecure.h>
  WebServer server(80);
#endif

#include <UniversalTelegramBot.h>
#include <ArduinoJson.h>
#include <DHT.h>

// ─── Konfigurasi WiFi ─────────────────────────────────────────
const char* WIFI_SSID     = "HELLO";
const char* WIFI_PASSWORD = "katasandi";

// ─── Konfigurasi Telegram ─────────────────────────────────────
// Dapatkan token dari @BotFather di Telegram
const char* BOT_TOKEN = "8851953016:AAHE3hLzDcs_w0J0aLTq4_irL7KxHJYhxLg";
// Chat ID Anda (dapatkan dari @userinfobot di Telegram)
const String CHAT_ID  = "6327872096";

// ─── Pin Relay (Active LOW - relay menyala saat pin LOW) ─────
#ifdef BOARD_ESP8266
  #define RELAY1_PIN  D1   // Lampu 1
  #define RELAY2_PIN  D2   // Lampu 2
  #define RELAY3_PIN  D3   // Lampu 3
  #define RELAY4_PIN  D4   // Lampu 4
#else
  #define RELAY1_PIN  23
  #define RELAY2_PIN  19
  #define RELAY3_PIN  18
  #define RELAY4_PIN  5
#endif

// ─── Pin DHT Sensor ───────────────────────────────────────────
#ifdef BOARD_ESP8266
  #define DHT_PIN     D5
#else
  #define DHT_PIN     4
#endif

// Ganti DHT11 dengan DHT22 jika menggunakan DHT22
#define DHT_TYPE    DHT11

// ─── Inisialisasi Objek ───────────────────────────────────────
DHT dht(DHT_PIN, DHT_TYPE);

#ifdef BOARD_ESP8266
  X509List cert(TELEGRAM_CERTIFICATE_ROOT);
  WiFiClientSecure client;
#else
  WiFiClientSecure client;
#endif

UniversalTelegramBot bot(BOT_TOKEN, client);

// ─── Variabel State Relay ─────────────────────────────────────
bool relay1State = false;
bool relay2State = false;
bool relay3State = false;
bool relay4State = false;

// ─── Variabel Sensor ──────────────────────────────────────────
float temperature = 0.0;
float humidity    = 0.0;
String lastUpdate = "--:--:--";

// ─── Timer ───────────────────────────────────────────────────
unsigned long lastBotCheck    = 0;
unsigned long lastSensorRead  = 0;
unsigned long lastVariasiTime = 0;
const unsigned long BOT_INTERVAL    = 1000;  // cek pesan tiap 1 detik
const unsigned long SENSOR_INTERVAL = 5000;  // baca sensor tiap 5 detik

// Variasi state
bool variasiMode1 = false;  // efek bergantian relay 1&2
bool variasiMode2 = false;  // efek bergantian relay 3&4
int  variasiStep  = 0;

// ─── Fungsi Helper ───────────────────────────────────────────
void setRelay(int relay, bool state) {
  // Relay Active LOW: state=true -> pin LOW (ON), state=false -> pin HIGH (OFF)
  int pin;
  switch (relay) {
    case 1: pin = RELAY1_PIN; relay1State = state; break;
    case 2: pin = RELAY2_PIN; relay2State = state; break;
    case 3: pin = RELAY3_PIN; relay3State = state; break;
    case 4: pin = RELAY4_PIN; relay4State = state; break;
    default: return;
  }
  digitalWrite(pin, state ? LOW : HIGH);
}

String getStatusEmoji(bool state) {
  return state ? "✅" : "❌";
}

String getStatusText(bool state) {
  return state ? "ON" : "OFF";
}

// Kirim notifikasi status relay
void sendRelayNotification(int relay, bool state) {
  String msg = "💡 *Lampu " + String(relay) + "*\n";
  msg += "Status: " + String(state ? "🟢 MENYALA" : "🔴 MATI") + "\n";
  msg += "Waktu: " + lastUpdate;
  bot.sendMessage(CHAT_ID, msg, "Markdown");
}

// Kirim menu utama
void sendMainMenu(String chat_id) {
  String msg = "🏠 *Smart Home Control Panel*\n\n";
  msg += "══════════════════\n";
  msg += "💡 *Kontrol Lampu:*\n";
  msg += "/lampu1\\\\_on - Nyalakan Lampu 1\\n";
  msg += "/lampu1\\\\_off - Matikan Lampu 1\\n";
  msg += "/lampu2\\\\_on - Nyalakan Lampu 2\\n";
  msg += "/lampu2\\\\_off - Matikan Lampu 2\\n";
  msg += "/lampu3\\\\_on - Nyalakan Lampu 3\\n";
  msg += "/lampu3\\\\_off - Matikan Lampu 3\\n";
  msg += "/lampu4\\\\_on - Nyalakan Lampu 4\\n";
  msg += "/lampu4\\\\_off - Matikan Lampu 4\\n\\n";
  msg += "══════════════════\n";
  msg += "🌡️ *Sensor:*\n";
  msg += "/sensor - Suhu & Kelembaban\\n\\n";
  msg += "══════════════════\n";
  msg += "✨ *Variasi Lampu:*\n";
  msg += "/variasi1\\\\_on - Nyalakan Variasi 1\\n";
  msg += "/variasi1\\\\_off - Matikan Variasi 1\\n";
  msg += "/variasi2\\\\_on - Nyalakan Variasi 2\\n";
  msg += "/variasi2\\\\_off - Matikan Variasi 2\\n\\n";
  msg += "══════════════════\n";
  msg += "⚡ *Lainnya:*\n";
  msg += "/status - Lihat semua status\\n";
  msg += "/all\\\\_on - Nyalakan semua\\n";
  msg += "/all\\\\_off - Matikan semua\\n";
  bot.sendMessage(chat_id, msg, "Markdown");
}

// Kirim status semua relay + sensor
void sendAllStatus(String chat_id) {
  readSensor();
  String msg = "📊 *Status Sistem Smart Home*\\n\\n";
  msg += "══════════════════\\n";
  msg += "💡 *Relay / Lampu:*\\n";
  msg += getStatusEmoji(relay1State) + " Lampu 1: *" + getStatusText(relay1State) + "*\\n";
  msg += getStatusEmoji(relay2State) + " Lampu 2: *" + getStatusText(relay2State) + "*\\n";
  msg += getStatusEmoji(relay3State) + " Lampu 3: *" + getStatusText(relay3State) + "*\\n";
  msg += getStatusEmoji(relay4State) + " Lampu 4: *" + getStatusText(relay4State) + "*\\n\\n";
  msg += "══════════════════\\n";
  msg += "🌡️ *Sensor DHT:*\\n";
  msg += "Suhu     : *" + String(temperature, 1) + " °C*\\n";
  msg += "Kelembaban: *" + String(humidity, 1) + " %*\\n\\n";
  msg += "══════════════════\\n";
  msg += "✨ *Variasi:*\\n";
  msg += (variasiMode1 ? "✅" : "❌") + String(" Variasi 1: ") + (variasiMode1 ? "Aktif" : "Nonaktif") + "\\n";
  msg += (variasiMode2 ? "✅" : "❌") + String(" Variasi 2: ") + (variasiMode2 ? "Aktif" : "Nonaktif") + "\\n\\n";
  msg += "🕐 Update: " + lastUpdate;
  bot.sendMessage(chat_id, msg, "Markdown");
}

// Baca sensor DHT
void readSensor() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (!isnan(h) && !isnan(t)) {
    humidity    = h;
    temperature = t;
  }
}

// Format waktu uptime sebagai jam:menit:detik
String getUptime() {
  unsigned long ms = millis();
  unsigned long s  = ms / 1000;
  unsigned long m  = s / 60;
  unsigned long h  = m / 60;
  char buf[10];
  sprintf(buf, "%02lu:%02lu:%02lu", h % 24, m % 60, s % 60);
  return String(buf);
}

// ... Rest of functions omitted to fit typical storage ...
`;
