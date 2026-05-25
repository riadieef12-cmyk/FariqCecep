import React, { useState, useEffect } from "react";
import { Cpu, Terminal, Radio, Server, Compass } from "lucide-react";

interface DeviceSimulatorProps {
  boardType: "ESP32" | "ESP8266";
  relayStates: { [key: number]: boolean };
  temperature: number;
  humidity: number;
  variasi1: boolean;
  variasi2: boolean;
  logs: Array<{ id: string; message: string; timestamp: string }>;
}

export default function DeviceSimulator({
  boardType,
  relayStates,
  temperature,
  humidity,
  variasi1,
  variasi2,
  logs,
}: DeviceSimulatorProps) {
  const [serialLogs, setSerialLogs] = useState<string[]>([]);

  // Push system logs into physical Serial Monitor feed
  useEffect(() => {
    const initLogs = [
      "=== Smart Home IoT Booting ===",
      boardType === "ESP32" ? "Board Selected: ESP32 DEVKIT V1" : "Board Selected: ESP8266 NodeMCU D1 Mini",
      "Initializing outputs (Active LOW Relays)...",
      "Relay pins set to HIGH (OFF)",
      "Inisialisasi DHT sensor... Oke",
      "Menghubungkan ke WiFi HELLO ..............",
      "WiFi terhubung! IP Address: 192.168.1.150",
      "SSL Certificate trust setup complete.",
      "Web server aktif di http://192.168.1.150:80",
      "Telegram Bot authenticated successfully.",
      "🚀 Smart Home IoT Online! (Sent Telegram startup msg)",
      "=== Sistem Siap ===",
    ];
    setSerialLogs(initLogs);
  }, [boardType]);

  // Hook listening to user events and logging them on simulated Serial port
  useEffect(() => {
    if (logs.length === 0) return;
    const latest = logs[0];
    const time = latest.timestamp;

    let serialMsg = "";
    if (latest.message.toLowerCase().includes("suara")) {
      serialMsg = `[VOICE] Received command: ${latest.message}`;
    } else if (latest.message.toLowerCase().includes("lampu") || latest.message.toLowerCase().includes("relay")) {
      serialMsg = `[RELAY] Status updated: ${latest.message}`;
    } else if (latest.message.toLowerCase().includes("variasi")) {
      serialMsg = `[SEQ] Variation toggled: ${latest.message}`;
    } else {
      serialMsg = `[SYS] ${latest.message}`;
    }

    setSerialLogs((prev) => [serialMsg, ...prev.slice(0, 40)]);
  }, [logs]);

  // Periodic simulated polling serial messages (simulate loop)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().toLocaleTimeString("id-ID");
      const ticks = [
        `[DHT] Telemetry polled. Suhu: ${temperature.toFixed(1)}°C, Kelem: ${humidity.toFixed(1)}%`,
        `[TELEGRAM] Bot checking updates... No new messages`,
        `[WEBSERVER] Client ping from gateway`,
      ];
      if (variasi1) {
        ticks.push(`[SEQ] Variasi 1 looping. Lampu 1 & 2 toggled...`);
      }
      if (variasi2) {
        ticks.push(`[SEQ] Variasi 2 looping. Lampu 3 & 4 toggled...`);
      }

      // Pick a random tick update occasionally
      const r = Math.floor(Math.random() * ticks.length);
      setSerialLogs((prev) => [ticks[r], ...prev.slice(0, 40)]);
    }, 6000);

    return () => clearInterval(timer);
  }, [temperature, humidity, variasi1, variasi2]);

  return (
    <div className="glass rounded-[2rem] p-6 text-slate-100 flex flex-col justify-between h-full select-none">
      <div>
        <div className="flex items-center justify-between mb-5 border-b border-[#6D5EF5]/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
              <Cpu className="w-4.5 h-4.5" />
            </span>
            <div className="text-left font-display">
              <h2 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                PHYSICAL CHIP SIMULATOR
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Visual NodeMCU ESP-WROOM-32 Pinout</p>
            </div>
          </div>
          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold rounded-lg font-mono tracking-wider animate-pulse glow-green">
            EMBEDDED HW ACTIVE
          </span>
        </div>

        {/* CSS styled representation of the physical microchip board */}
        <div className="bg-slate-950/80 border border-[#6D5EF5]/10 rounded-2xl p-5 mb-6 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-2 left-2 flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" title="VCC 5V" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="GND" />
          </div>

          <div className="relative w-full max-w-sm border-2 border-[#6D5EF5]/20 bg-slate-900/60 p-4 rounded-xl shadow-lg flex flex-col items-center">
            {/* ESP Chip details */}
            <div className="w-24 h-24 bg-slate-950/90 border-2 border-[#6D5EF5]/20 rounded-lg flex flex-col items-center justify-center relative p-2 shadow-inner mb-4">
              <span className="text-[8px] font-mono text-slate-500 font-bold uppercase">Espressif</span>
              <Cpu className="w-8 h-8 text-slate-400 my-1 animate-pulse" />
              <span className="text-[9px] font-mono font-bold text-slate-300">ESP32-WROOM</span>
              <div className="absolute -bottom-1 inset-x-3 h-1.5 bg-amber-600 rounded-md shadow-xs opacity-80" />
            </div>

            {/* Simulated Live status panel screen on the board */}
            <div className="w-full bg-[#030712] text-green-400 border border-[#6D5EF5]/15 font-mono text-[9px] p-2 rounded-lg mb-4 shadow-inner space-y-1">
              <div className="flex justify-between border-b border-slate-900/60 pb-0.5 text-slate-400">
                <span>[ESP-MONITOR]</span>
                <span className="animate-pulse text-green-400">● LIVE</span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 text-[8px]">
                <span className="text-slate-400">BOARD TYPE:</span>
                <span className="text-white font-bold">{boardType}</span>
                <span className="text-slate-400">TELEMETRY:</span>
                <span className="text-brand-light font-bold font-mono">{temperature.toFixed(0)}°C / {humidity.toFixed(0)}%</span>
                <span className="text-slate-400">RELAY ST:</span>
                <span className="text-slate-100 font-bold">
                  {relayStates[1] ? "1" : "0"} • {relayStates[2] ? "1" : "0"} • {relayStates[3] ? "1" : "0"} • {relayStates[4] ? "1" : "0"}
                </span>
                <span className="text-slate-400">VARIASI:</span>
                <span className="text-amber-400 font-bold font-mono">
                  {variasi1 ? "VAR1" : variasi2 ? "VAR2" : "NONE"}
                </span>
              </div>
            </div>

            {/* GPIO Relay Indicators (Pins) */}
            <div className="w-full grid grid-cols-4 gap-2 text-center text-[9px]">
              {[1, 2, 3, 4].map((id) => {
                const pinNum = boardType === "ESP32" ? [23, 19, 18, 5][id - 1] : `D${id}`;
                const isOn = relayStates[id];
                return (
                  <div
                    key={id}
                    className={`p-1.5 rounded-lg border transition-all ${
                      isOn
                        ? "bg-[#6D5EF5]/15 border-[#6D5EF5]/40 text-white"
                        : "bg-slate-950/60 border-slate-900 text-slate-500"
                    }`}
                  >
                    <div className="font-mono font-bold">L{id}</div>
                    <div className="text-[7.5px] font-semibold text-slate-400 my-0.5">GPIO{pinNum}</div>
                    <div className="flex justify-center mt-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOn ? "bg-green-500 animate-pulse glow-green" : "bg-slate-800"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Simulated Serial Monitor */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Terminal className="w-4 h-4 text-brand-light" />
            <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">
              SERIAL DEBUGLOG MONITOR (115200 BAUD)
            </span>
          </div>

          <div className="bg-black/90 p-4 rounded-2xl border border-[#6D5EF5]/15 h-44 overflow-y-auto font-mono text-[9.5px] space-y-1 text-slate-300">
            {serialLogs.map((log, index) => {
              const isEvent = log.startsWith("[");
              const isInit = log.startsWith("==") || log.startsWith("co");
              let colorClass = "text-slate-300";

              if (isInit) colorClass = "text-amber-400";
              else if (log.includes("[RELAY]")) colorClass = "text-emerald-400";
              else if (log.includes("[DHT]")) colorClass = "text-cyan-400";
              else if (log.includes("[VOICE]")) colorClass = "text-[#6D5EF5]";
              else if (log.includes("[SEQ]")) colorClass = "text-indigo-300";

              return (
                <div key={index} className={`flex items-start gap-1 ${colorClass}`}>
                  <span className="text-slate-600 shrink-0 select-none">&gt;</span>
                  <span className="leading-relaxed whitespace-pre-wrap">{log}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-[10px] text-slate-500 font-medium text-center mt-3 pt-3 border-t border-[#6D5EF5]/10">
        Simulasi interaktif dijalankan secara asinkron di browser Anda.
      </div>
    </div>
  );
}
