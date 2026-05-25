import React, { useState } from "react";
import { ScrollText, Trash2, Filter, AlertCircle, RefreshCw } from "lucide-react";
import { ActivityLog as LogType } from "../types";

interface ActivityLogProps {
  logs: LogType[];
  onClearLogs: () => void;
}

export default function ActivityLog({ logs, onClearLogs }: ActivityLogProps) {
  const [filterCategory, setFilterCategory] = useState<"all" | "relay" | "sensor" | "voice" | "system">("all");

  const filteredLogs = logs.filter((log) => {
    if (filterCategory === "all") return true;
    return log.category === filterCategory;
  });

  const getLogColors = (type: LogType["type"]) => {
    switch (type) {
      case "relay":
        return {
          bg: "bg-emerald-500/5 border-emerald-500/10",
          text: "text-emerald-400",
          accentDot: "bg-emerald-400 glow-green",
        };
      case "sensor":
        return {
          bg: "bg-cyan-500/5 border-cyan-500/10",
          text: "text-cyan-400",
          accentDot: "bg-cyan-400",
        };
      case "voice":
        return {
          bg: "bg-purple-500/5 border-purple-500/10",
          text: "text-purple-400",
          accentDot: "bg-[#6D5EF5] shadow-[#6D5EF5]/50",
        };
      case "system":
        return {
          bg: "bg-[#6D5EF5]/5 border-[#6D5EF5]/10",
          text: "text-slate-300",
          accentDot: "bg-[#6D5EF5]",
        };
      case "error":
        return {
          bg: "bg-rose-500/5 border-rose-500/10",
          text: "text-rose-400",
          accentDot: "bg-rose-400 shadow-rose-950/50",
        };
      default:
        return {
          bg: "bg-slate-900/40 border-slate-800",
          text: "text-slate-300",
          accentDot: "bg-slate-500",
        };
    }
  };

  return (
    <div className="glass rounded-[2rem] p-6 flex flex-col justify-between h-full select-none">
      <div>
        {/* Title and Controls header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
              <ScrollText className="w-4 h-4" />
            </span>
            <h2 className="text-xs font-bold text-slate-300 tracking-wider uppercase">
              Log Aktifitas IoT
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClearLogs}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/35 rounded-xl transition-all cursor-pointer"
              title="Bersihkan Log"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Categories selector */}
        <div className="flex flex-wrap gap-1.5 mb-4 p-1 bg-slate-950/60 rounded-xl border border-[#6D5EF5]/15">
          {[
            { id: "all", label: "Semua" },
            { id: "relay", label: "Relay" },
            { id: "sensor", label: "DHT" },
            { id: "voice", label: "Suara" },
            { id: "system", label: "Sistem" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id as any)}
              className={`flex-1 text-[11px] font-bold py-1.5 px-2 rounded-lg transition-all cursor-pointer ${
                filterCategory === cat.id
                  ? "bg-[#6D5EF5] text-white shadow-lg shadow-brand/25"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Real logs stream container */}
        <div className="border border-[#6D5EF5]/10 rounded-2xl bg-slate-950/40 p-3 h-80 overflow-y-auto space-y-2">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log) => {
              const styles = getLogColors(log.type);
              return (
                <div
                  key={log.id}
                  className={`p-3 rounded-xl border text-[11px] flex gap-2.5 items-start justify-between shadow-xs transition-all ${styles.bg}`}
                >
                  <div className="flex gap-2 items-start">
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${styles.accentDot}`} />
                    <div>
                      <p className={`font-semibold tracking-wide ${styles.text}`}>
                        {log.message}
                      </p>
                      {log.details && (
                        <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed font-mono font-medium">
                          {log.details}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500 font-mono shrink-0 select-none">
                    {log.timestamp}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-1.5">
              <AlertCircle className="w-6 h-6 text-slate-600" />
              <p className="text-xs font-semibold">Tidak Ada Rekaman Aktivitas</p>
              <p className="text-[10px] text-slate-500">Log akan bertambah otomatis saat status berubah.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#6D5EF5]/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
        <span>Total Log: {logs.length} baris</span>
        <span className="flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#6D5EF5]" />
          Live stream data active
        </span>
      </div>
    </div>
  );
}
