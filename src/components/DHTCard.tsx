import React, { useState } from "react";
import { Thermometer, Droplets, Info, ChevronsUpDown, Sliders } from "lucide-react";
import { DHTReading } from "../types";

interface DHTCardProps {
  temperature: number;
  humidity: number;
  onSensorChange: (temp: number, humi: number) => void;
  history: DHTReading[];
}

export default function DHTCard({
  temperature,
  humidity,
  onSensorChange,
  history,
}: DHTCardProps) {
  const [showSliders, setShowSliders] = useState(false);

  // Helper calculating SVG Path for Sparkline graph
  const getSvgPath = (data: number[], minVal: number, maxVal: number) => {
    if (data.length < 2) return "";
    const width = 500;
    const height = 80;
    const padding = 5;

    const range = maxVal - minVal || 10;
    const xStep = width / (data.length - 1);

    const points = data.map((val, idx) => {
      const x = idx * xStep;
      // invert y coordinate because SVG y increases downwards
      const normalizedY = (val - minVal) / range;
      const y = height - padding - normalizedY * (height - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return `M ${points.join(" L ")}`;
  };

  const getSvgAreaPath = (data: number[], minVal: number, maxVal: number) => {
    const linePath = getSvgPath(data, minVal, maxVal);
    if (!linePath) return "";
    const width = 500;
    const height = 80;
    return `${linePath} L ${width},${height} L 0,${height} Z`;
  };

  const tempHistory = history.map((h) => h.temp);
  const humiHistory = history.map((h) => h.humi);

  const minTemp = Math.min(...tempHistory, 15) - 2;
  const maxTemp = Math.max(...tempHistory, 40) + 2;
  const minHumi = Math.min(...humiHistory, 20) - 5;
  const maxHumi = Math.max(...humiHistory, 90) + 5;

  // Visual helper for Comfort Level
  const getComfortStatus = (t: number, h: number) => {
    if (t > 30) return { label: "Panas", color: "text-amber-400 bg-amber-500/15 border-amber-500/20" };
    if (t < 20) return { label: "Dingin", color: "text-sky-400 bg-sky-500/15 border-sky-500/20" };
    if (h > 75) return { label: "Lembap (Humid)", color: "text-teal-400 bg-teal-500/15 border-teal-500/20" };
    return { label: "Suhu Ideal", color: "text-green-400 bg-green-500/15 border-green-500/25 glow-green" };
  };

  const comfort = getComfortStatus(temperature, humidity);

  return (
    <div className="glass select-none rounded-[2rem] p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
              <Thermometer className="w-4 h-4" />
            </span>
            <h2 className="text-xs font-bold text-slate-300 tracking-wider uppercase">
              Sensor DHT11 / DHT22
            </h2>
          </div>
          <button
            onClick={() => setShowSliders(!showSliders)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              showSliders
                ? "bg-[#6D5EF5] text-white border-transparent shadow-lg shadow-brand/25"
                : "bg-slate-950/40 text-slate-300 border-[#6D5EF5]/20 hover:bg-[#6D5EF5]/10"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showSliders ? "Simpan" : "Simulasi DHT"}</span>
          </button>
        </div>

        {/* Displays Temp & Humidity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Temperature */}
          <div className="bg-slate-950/30 hover:bg-slate-950/50 border border-[#6D5EF5]/15 p-5 rounded-2xl transition-all">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                TEMPERATUR SUHU
              </span>
              <Thermometer className="w-4.5 h-4.5 text-orange-400 animate-pulse" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-display font-bold text-white">
                {temperature.toFixed(1)}
              </span>
              <span className="text-lg font-bold text-[#6D5EF5] font-display">°C</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">
              Satuan Celcius (DHT Pin 4)
            </p>
          </div>

          {/* Humidity */}
          <div className="bg-slate-950/30 hover:bg-slate-950/50 border border-[#6D5EF5]/15 p-5 rounded-2xl transition-all">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                KELEMBABAN UDARA
              </span>
              <Droplets className="w-4.5 h-4.5 text-sky-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-display font-bold text-white">
                {humidity.toFixed(1)}
              </span>
              <span className="text-lg font-bold text-[#6D5EF5] font-display">% RH</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">
              Relative Humidity (DHT Pin 4)
            </p>
          </div>
        </div>

        {/* Simulator controls */}
        {showSliders && (
          <div className="bg-[#6D5EF5]/5 border border-[#6D5EF5]/20 p-4 rounded-2xl mb-6 space-y-4 animate-fadeIn transition-all">
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-1">
                <span>Simulasikan Suhu (°C)</span>
                <span className="font-mono text-brand-light">{temperature.toFixed(1)} °C</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                step="0.5"
                value={temperature}
                onChange={(e) => onSensorChange(parseFloat(e.target.value), humidity)}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#6D5EF5]"
              />
            </div>
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-1">
                <span>Simulasikan Kelembaban (%)</span>
                <span className="font-mono text-sky-400">{humidity.toFixed(1)} %</span>
              </div>
              <input
                type="range"
                min="15"
                max="95"
                step="1"
                value={humidity}
                onChange={(e) => onSensorChange(temperature, parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#6D5EF5] shrink-0" />
              <span>Geser pin untuk memodifikasi telemetry live sensor DHT11/DHT22.</span>
            </div>
          </div>
        )}

        {/* Real-time Line Graph */}
        <div className="mt-2 border border-[#6D5EF5]/10 rounded-2xl p-4 bg-slate-950/20">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-400">Live Telemetry History</span>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#6D5EF5]" />
                <span className="font-medium text-slate-400">Suhu</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8]" />
                <span className="font-medium text-slate-400">Lembap</span>
              </div>
            </div>
          </div>

          <div className="relative h-20 w-full bg-slate-950/90 border border-[#6D5EF5]/15 rounded-xl overflow-hidden">
            {history.length > 1 ? (
              <>
                <svg className="w-full h-full" viewBox="0 0 500 80" preserveAspectRatio="none">
                  {/* Gradients */}
                  <defs>
                    <linearGradient id="tempGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6D5EF5" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#6D5EF5" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="humiGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Areas */}
                  <path
                    d={getSvgAreaPath(tempHistory, minTemp, maxTemp)}
                    fill="url(#tempGlow)"
                  />
                  <path
                    d={getSvgAreaPath(humiHistory, minHumi, maxHumi)}
                    fill="url(#humiGlow)"
                  />

                  {/* Lines */}
                  <path
                    d={getSvgPath(tempHistory, minTemp, maxTemp)}
                    fill="none"
                    stroke="#6D5EF5"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={getSvgPath(humiHistory, minHumi, maxHumi)}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-[11px] text-slate-500 font-mono">
                Mengumpulkan telemetry...
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#6D5EF5]/10 flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium">Kategori Lingkungan:</span>
        <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${comfort.color}`}>
          {comfort.label}
        </span>
      </div>
    </div>
  );
}
