import React, { useState } from "react";
import { Copy, Check, FileCode, BookOpen, Layers, Settings, Coffee } from "lucide-react";

interface ArduinoCodeViewerProps {
  originalCode: string;
}

export default function ArduinoCodeViewer({ originalCode }: ArduinoCodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"code" | "libs" | "endpoints">("code");

  const handleCopy = () => {
    navigator.clipboard.writeText(originalCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-[2rem] p-6 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-[#6D5EF5]/10">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/15 rounded-lg">
            <FileCode className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-xs font-bold text-slate-300 tracking-wider uppercase">
              Dokumentasi &amp; Kode Hardware
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Setup NodeMCU / ESP32 Firmware</p>
          </div>
        </div>

        {/* Selection Tabs */}
        <div className="flex bg-slate-950/60 p-1 rounded-xl text-xs font-semibold self-end border border-[#6D5EF5]/15">
          <button
            onClick={() => setActiveTab("code")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "code" ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/25" : "text-slate-405 text-slate-400 hover:text-white"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Firmware.ino</span>
          </button>
          <button
            onClick={() => setActiveTab("libs")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "libs" ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/25" : "text-slate-405 text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>
          <button
            onClick={() => setActiveTab("endpoints")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "endpoints" ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/25" : "text-slate-405 text-slate-400 hover:text-white"
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Endpoint</span>
          </button>
        </div>
      </div>

      {activeTab === "code" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-300 font-medium bg-slate-950/40 px-4 py-2.5 border border-[#6D5EF5]/15 rounded-xl">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 glow-green animate-pulse" />
              <span>Arduino IDE / VSCode PlatformIO OK</span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs text-white hover:text-white px-2.5 py-1.5 bg-[#6D5EF5]/20 border border-[#6D5EF5]/40 rounded-lg hover:bg-[#6D5EF5]/30 cursor-pointer transition-all font-semibold"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Kode</span>
                </>
              )}
            </button>
          </div>

          <div className="relative rounded-2xl border border-[#6D5EF5]/10 shadow-sm overflow-hidden bg-slate-950 select-all">
            <pre className="p-4 text-[11px] font-mono leading-relaxed text-slate-300 max-h-96 overflow-y-auto whitespace-pre-wrap">
              <code>{originalCode}</code>
            </pre>
          </div>
        </div>
      )}

      {activeTab === "libs" && (
        <div className="space-y-4">
          <div className="bg-slate-950/20 p-4 border border-[#6D5EF5]/15 rounded-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 block">
              Library yang Dibutuhkan (Arduino Library Manager)
            </h3>
            <div className="space-y-3">
              {[
                {
                  name: "UniversalTelegramBot",
                  ver: "v1.3.0 or higher",
                  desc: "Digunakan untuk menangani API Polling Telegram (membaca pesan commands, chat ID, serta mengirimkan notifikasi relay dan sensor secara real-time).",
                },
                {
                  name: "ArduinoJson",
                  ver: "v6.x (Wajib v6 untuk kompatibilitas)",
                  desc: "Digunakan untuk parsing object JSON data, me-serialize payload telemetry status relay maupun DHT untuk respons client.",
                },
                {
                  name: "DHT sensor library by Adafruit",
                  ver: "v1.4.x",
                  desc: "Mengambil input pembacaan dari sensor kelembaban dan suhu DHT11 / DHT22 pada physical pin microchip.",
                },
              ].map((lib, i) => (
                <div key={i} className="bg-slate-950/40 border border-[#6D5EF5]/10 p-3.5 rounded-xl flex gap-3 text-xs">
                  <div className="h-6 w-6 bg-[#6D5EF5]/20 text-[#6D5EF5] border border-[#6D5EF5]/30 rounded-lg flex items-center justify-center font-bold font-display">
                    {i + 1}
                  </div>
                  <div>
                    <span className="font-bold text-white block">{lib.name}</span>
                    <span className="text-[10px] font-semibold text-[#6D5EF5] block mt-0.5 font-mono">{lib.ver}</span>
                    <p className="text-slate-400 mt-1 leading-relaxed text-[11px]">{lib.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "endpoints" && (
        <div className="space-y-4">
          <div className="bg-slate-950/20 p-4 border border-[#6D5EF5]/15 rounded-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 block">
              Web Server REST API Endpoint Documentation
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Chip ESP8266/ESP32 bertindak sebagai Web Server REST HTTP pada Port 80. Aplikasi front-end Anda melakukan fetch calls ke URL/IP untuk monitoring status sbb:
            </p>

            <div className="space-y-3">
              {[
                { method: "GET", path: "/", desc: "Melayani tampilan HTML visual interface di browser." },
                { method: "GET", path: "/status", desc: "Mengirimkan response payload JSON dengan detail kelembaban temp, humi, serta state status ke-4 relay lampu." },
                { method: "GET", path: "/relay?n=[1-4]&s=[0|1]", desc: "Mengendalikan port relay nomor n (1 sampai 4) ke status s (0=Mati/OFF, 1=Hidup/ON)." },
                { method: "GET", path: "/all_on", desc: "Instruksi seketika untuk menyalakan ke-4 relay lampu secara serempak." },
                { method: "GET", path: "/all_off", desc: "Instruksi seketika untuk mematikan ke-4 relay lampu secara serempak." },
                { method: "GET", path: "/variasi1_on", desc: "Mengaktifkan rantaian variasi lampu 1 & 2 berkedip selang 500ms." },
              ].map((endpoint, i) => (
                <div key={i} className="bg-slate-950/40 border border-[#6D5EF5]/10 p-3 rounded-xl flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 font-bold px-2 py-0.5 text-[9px] rounded-md font-mono shadow-xs">
                      {endpoint.method}
                    </span>
                    <span className="font-mono font-bold text-white">{endpoint.path}</span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium text-right leading-relaxed text-[11px]">
                    {endpoint.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
