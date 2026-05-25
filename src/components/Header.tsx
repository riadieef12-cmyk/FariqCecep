import React, { useEffect, useState } from "react";
import { Cpu, Wifi, Radio, Clock, ShieldAlert } from "lucide-react";

interface HeaderProps {
  boardType: "ESP32" | "ESP8266";
  setBoardType: (type: "ESP32" | "ESP8266") => void;
  wifiSSID: string;
  isOnline: boolean;
  uptime: string;
}

export default function Header({
  boardType,
  setBoardType,
  wifiSSID,
  isOnline,
  uptime,
}: HeaderProps) {
  return (
    <header className="glass rounded-[2rem] p-6 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#6D5EF5]/15 border border-[#6D5EF5]/25 text-brand rounded-2xl glow-accent">
            <Cpu className="w-7 h-7 text-[#6D5EF5]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white mb-0.5 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#6D5EF5] rounded-full glow-accent animate-pulse inline-block"></span>
              SMART HUB <span className="text-[#6D5EF5] font-light font-mono">IOT</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium tracking-wide">
              Dashboard Monitoring & Kontrol Relay • Sensor DHT11/22 • Telegram Bot
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        {/* Board Switcher */}
        <div className="bg-slate-950/60 p-1 rounded-xl flex items-center text-xs font-semibold text-slate-400 border border-[#6D5EF5]/15">
          <button
            onClick={() => setBoardType("ESP32")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              boardType === "ESP32"
                ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/20"
                : "hover:text-white"
            }`}
          >
            ESP32 DEV
          </button>
          <button
            onClick={() => setBoardType("ESP8266")}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              boardType === "ESP8266"
                ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/20"
                : "hover:text-white"
            }`}
          >
            ESP8266 NodeMCU
          </button>
        </div>

        {/* Live Network & Uptime Indicators */}
        <div className="flex items-center gap-2 bg-slate-950/40 border border-[#6D5EF5]/10 py-1.5 px-3 rounded-xl text-xs font-medium text-slate-300">
          <Wifi className="w-4 h-4 text-emerald-500" />
          <span>SSID: <span className="font-semibold text-white font-mono">{wifiSSID}</span></span>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/40 border border-[#6D5EF5]/10 py-1.5 px-3 rounded-xl text-xs font-medium text-slate-300">
          <Clock className="w-4 h-4 text-[#6D5EF5]" />
          <span>Uptime: <span className="font-semibold text-white font-mono">{uptime}</span></span>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-1.5 px-3 rounded-xl text-xs font-bold shadow-xs glow-green">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{isOnline ? "ONLINE" : "OFFLINE"}</span>
        </div>
      </div>
    </header>
  );
}
