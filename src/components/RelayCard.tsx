import React from "react";
import { Lightbulb, Power, Zap, Shield, Play, Square, Settings, RefreshCw } from "lucide-react";
import { RelayConfig } from "../types";

interface RelayCardProps {
  relayStates: { [key: number]: boolean };
  onToggle: (id: number) => void;
  onAllOn: () => void;
  onAllOff: () => void;
  variasi1: boolean;
  variasi2: boolean;
  onToggleVariasi1: (active: boolean) => void;
  onToggleVariasi2: (active: boolean) => void;
  boardType: "ESP32" | "ESP8266";
}

export default function RelayCard({
  relayStates,
  onToggle,
  onAllOn,
  onAllOff,
  variasi1,
  variasi2,
  onToggleVariasi1,
  onToggleVariasi2,
  boardType,
}: RelayCardProps) {
  // Configured relays mapped to their pin connections from C++ code
  const relays: RelayConfig[] = [
    {
      id: 1,
      name: "Lampu 1",
      pinEsp32: 23,
      pinEsp8266: "D1",
      icon: "Lightbulb",
      purpose: "Ruang Tamu",
    },
    {
      id: 2,
      name: "Lampu 2",
      pinEsp32: 19,
      pinEsp8266: "D2",
      icon: "Lightbulb",
      purpose: "Kamar Tidur",
    },
    {
      id: 3,
      name: "Lampu 3",
      pinEsp32: 18,
      pinEsp8266: "D3",
      icon: "Lightbulb",
      purpose: "Dapur Utama",
    },
    {
      id: 4,
      name: "Lampu 4",
      pinEsp32: 5,
      pinEsp8266: "D4",
      icon: "Lightbulb",
      purpose: "Teras Depan",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Relay Tiles Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {relays.map((relay) => {
          const isOn = relayStates[relay.id];
          const activePin = boardType === "ESP32" ? `GPIO ${relay.pinEsp32}` : `Pin ${relay.pinEsp8266}`;

          return (
            <div
              key={relay.id}
              className={`glass rounded-[2rem] p-5 transition-all relative overflow-hidden select-none flex flex-col justify-between ${
                isOn
                  ? "border-[#6D5EF5]/50 glow-accent bg-[#6D5EF5]/10"
                  : "border-[#6D5EF5]/10 bg-slate-950/20 hover:border-[#6D5EF5]/30 hover:bg-slate-950/35"
              }`}
            >
              {/* Active state indicator dot */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5">
                <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-md border ${
                  isOn ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-950/60 text-slate-500 border-slate-800"
                }`}>
                  {activePin}
                </span>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  isOn ? "bg-green-500 glow-green led-flashing" : "bg-slate-700"
                }`} />
              </div>

              {/* Icon & Label */}
              <div className="mb-6">
                <div
                  onClick={() => onToggle(relay.id)}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer transition-all border ${
                    isOn
                      ? "bg-[#6D5EF5]/20 text-[#6D5EF5] border-[#6D5EF5]/40 glow-accent"
                      : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <Lightbulb className={`w-5 h-5 ${isOn ? "fill-[#6D5EF5]/40 text-[#6D5EF5] animate-pulse" : ""}`} />
                </div>
                <div className="mt-3">
                  <h3 className="font-display font-bold text-white text-base">
                    {relay.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">{relay.purpose}</p>
                </div>
              </div>

              {/* Status & Control Switch */}
              <div className="flex items-center justify-between pt-3 border-t border-[#6D5EF5]/10">
                <span className={`text-[10px] font-bold leading-none tracking-wide ${
                  isOn ? "text-green-400" : "text-slate-500"
                }`}>
                  {isOn ? "AKTIF • ON" : "STANDBY • OFF"}
                </span>

                <button
                  onClick={() => onToggle(relay.id)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isOn ? "bg-[#6D5EF5]" : "bg-slate-800 animate-none"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      isOn ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Global & Variasi Controls Multi-card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Bulk Action */}
        <div className="glass text-slate-200 rounded-[2.5rem] p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-300 tracking-wider uppercase mb-2 flex items-center gap-2">
              <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
                <Power className="w-4 h-4" />
              </span>
              Bulk Relay Actions
            </h3>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Kirim sinyal massal untuk menyalakan atau mematikan seluruh port relay sekaligus. Mode variasi otomatis dimatikan jika tombol dinonaktifkan.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onAllOn}
              className="flex-1 bg-green-505 bg-emerald-500 text-white font-bold py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 hover:bg-emerald-600 active:scale-[0.98] transition-all glow-green cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Nyalakan Semua
            </button>
            <button
              onClick={onAllOff}
              className="flex-1 bg-rose-500 text-white font-bold py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 hover:bg-rose-600 active:scale-[0.98] transition-all shadow-md shadow-rose-950/20 cursor-pointer"
            >
              <Power className="w-4 h-4" />
              Matikan Semua
            </button>
          </div>
        </div>

        {/* Variasi Mode Setup (Dynamic Sequencer) */}
        <div className="glass text-slate-200 rounded-[2.5rem] p-6">
          <h3 className="text-xs font-bold text-slate-300 tracking-wider uppercase mb-3 flex items-center gap-2">
            <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
              <RefreshCw className="w-4 h-4" />
            </span>
            Programmed Light Variations
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Nyalakan efek visual relay berkala. Variasi dijalankan langsung oleh chip ESP32/ESP8266 menggunakan delay internal.
          </p>

          <div className="space-y-3.5">
            {/* Variasi 1 Toggle */}
            <div className={`p-3.5 border rounded-2xl flex items-center justify-between transition-all ${
              variasi1 ? "border-[#6D5EF5]/40 bg-[#6D5EF5]/10" : "border-slate-800 bg-slate-950/40"
            }`}>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">Mode Variasi ✨ 1</span>
                  {variasi1 && (
                    <span className="px-1.5 py-0.5 bg-[#6D5EF5] text-white text-[9px] font-bold rounded-md animate-pulse">
                      AKTIF (500ms)
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Lampu 1 & 2 bergantian menyala secara sekuensial.
                </p>
              </div>

              <button
                onClick={() => onToggleVariasi1(!variasi1)}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  variasi1
                    ? "bg-rose-500/15 text-rose-400 border border-rose-500/20 hover:bg-rose-500/25"
                    : "bg-[#6D5EF5] text-white hover:bg-[#5a4ce0] glow-accent"
                }`}
              >
                {variasi1 ? (
                  <>
                    <Square className="w-3 h-3 fill-rose-400 text-rose-400" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" /> Mulai
                  </>
                )}
              </button>
            </div>

            {/* Variasi 2 Toggle */}
            <div className={`p-3.5 border rounded-2xl flex items-center justify-between transition-all ${
              variasi2 ? "border-[#6D5EF5]/40 bg-[#6D5EF5]/10" : "border-slate-800 bg-slate-950/40"
            }`}>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">Mode Variasi ✨ 2</span>
                  {variasi2 && (
                    <span className="px-1.5 py-0.5 bg-[#6D5EF5] text-white text-[9px] font-bold rounded-md animate-pulse">
                      AKTIF (700ms)
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Lampu 3 & 4 bergantian menyala secara sekuensial.
                </p>
              </div>

              <button
                onClick={() => onToggleVariasi2(!variasi2)}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                  variasi2
                    ? "bg-rose-500/15 text-rose-400 border border-rose-500/20 hover:bg-rose-500/25"
                    : "bg-[#6D5EF5] text-white hover:bg-[#5a4ce0] glow-accent"
                }`}
              >
                {variasi2 ? (
                  <>
                    <Square className="w-3 h-3 fill-rose-400 text-rose-400" /> Stop
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-white" /> Mulai
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
