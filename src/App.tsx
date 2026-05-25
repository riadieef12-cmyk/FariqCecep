import React, { useState, useEffect, useRef } from "react";
import { Cpu, Power, Volume2, Shield, Settings, Sliders } from "lucide-react";

import Header from "./components/Header";
import DHTCard from "./components/DHTCard";
import RelayCard from "./components/RelayCard";
import VoiceController from "./components/VoiceController";
import ActivityLog from "./components/ActivityLog";
import DeviceSimulator from "./components/DeviceSimulator";
import ArduinoCodeViewer from "./components/ArduinoCodeViewer";

import { DHTReading, ActivityLog as LogType } from "./types";
import { ARDUINO_SOURCE_CODE } from "./arduinoCodeTemplate";

export default function App() {
  const [boardType, setBoardType] = useState<"ESP32" | "ESP8266">("ESP32");
  const [isOnline, setIsOnline] = useState(true);

  // Simulated relay switches (Active LOW state, initialized to OFF)
  const [relayStates, setRelayStates] = useState<{ [key: number]: boolean }>({
    1: false,
    2: false,
    3: false,
    4: false,
  });

  // Simulated DHT readings
  const [temperature, setTemperature] = useState<number>(27.8);
  const [humidity, setHumidity] = useState<number>(58.0);
  const [dhtHistory, setDhtHistory] = useState<DHTReading[]>([]);

  // Simulation timers for Variasi Modes
  const [variasi1, setVariasi1] = useState(false);
  const [variasi2, setVariasi2] = useState(false);

  // Visual active steps for sequencing flashes
  const [variasiStep, setVariasiStep] = useState(0);

  // Simulated system runtime
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [logs, setLogs] = useState<LogType[]>([]);

  // Internal References for loops
  const variasi1IntervalRef = useRef<NodeJS.Timeout | null>(null);
  const variasi2IntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper inside standard React state to capture timestamp
  const getTimestamp = () => {
    return new Date().toLocaleTimeString("id-ID", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Helper to safely append logs
  const addLog = (
    message: string,
    type: LogType["type"] = "info",
    category: LogType["category"] = "system",
    details?: string
  ) => {
    const newLog: LogType = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: getTimestamp(),
      message,
      type,
      category,
      details,
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // Uptime tick counter
  useEffect(() => {
    const timer = setInterval(() => {
      setUptimeSeconds((prev) => prev + 1);
    }, 1000);

    // Bootstrap first logs
    addLog("Sistem Smart Home diaktifkan", "system", "system", "Boot NodeMCU ESP32 OK");
    addLog("Mendengarkan jaringan WiFi HELLO...", "system", "system", "IP assigned: 192.168.1.150");

    return () => clearInterval(timer);
  }, []);

  // Sync DHT graph array with historical elements
  useEffect(() => {
    // Populate with dummy initial data to make sparklines look gorgeous initially
    const initialHistory: DHTReading[] = [];
    const baseTime = Date.now();
    for (let i = 10; i >= 0; i--) {
      const timeStr = new Date(baseTime - i * 5000).toLocaleTimeString("id-ID", {
         hour12: false,
         hour: "2-digit",
         minute: "2-digit",
         second: "2-digit",
      });
      initialHistory.push({
        temp: 26.5 + Math.sin(i) * 0.4 + (Math.random() - 0.5) * 0.2,
        humi: 55.0 + Math.cos(i) * 1.5 + (Math.random() - 0.5) * 0.5,
        timestamp: timeStr,
      });
    }
    setDhtHistory(initialHistory);

    // Micro fluctuation feed for IoT sensor
    const sensorTimer = setInterval(() => {
      setTemperature((t) => {
        const delta = (Math.random() - 0.5) * 0.3;
        const nextTemp = Math.min(Math.max(t + delta, 15), 45);
        return parseFloat(nextTemp.toFixed(1));
      });
      setHumidity((h) => {
        const delta = Math.floor((Math.random() - 0.5) * 3);
        const nextHumi = Math.min(Math.max(h + delta, 20), 95);
        return nextHumi;
      });
    }, 5000);

    return () => clearInterval(sensorTimer);
  }, []);

  // Update history array coordinates whenever values change
  useEffect(() => {
    setDhtHistory((prev) => {
      const nextArr = [
        ...prev,
        { temp: temperature, humi: humidity, timestamp: getTimestamp() },
      ];
      if (nextArr.length > 20) return nextArr.slice(1);
      return nextArr;
    });
  }, [temperature, humidity]);

  // Handle Variasi Mode 1 Loop (Lampu 1 & 2 toggling every 500ms)
  useEffect(() => {
    if (variasi1) {
      addLog("Variasi Mode 1 Diaktifkan", "info", "system", "Lampu 1 & 2 bergantian 500ms");
      let step = 0;
      variasi1IntervalRef.current = setInterval(() => {
        setRelayStates((prev) => ({
          ...prev,
          1: step === 0,
          2: step !== 0,
        }));
        step = step === 0 ? 1 : 0;
      }, 500);
    } else {
      if (variasi1IntervalRef.current) {
        clearInterval(variasi1IntervalRef.current);
        variasi1IntervalRef.current = null;
        setRelayStates((prev) => ({ ...prev, 1: false, 2: false }));
        addLog("Variasi Mode 1 Dinonaktifkan", "info", "system", "Lampu 1 & 2 mati");
      }
    }

    return () => {
      if (variasi1IntervalRef.current) clearInterval(variasi1IntervalRef.current);
    };
  }, [variasi1]);

  // Handle Variasi Mode 2 Loop (Lampu 3 & 4 toggling every 700ms)
  useEffect(() => {
    if (variasi2) {
      addLog("Variasi Mode 2 Diaktifkan", "info", "system", "Lampu 3 & 4 bergantian 700ms");
      let step = 0;
      variasi2IntervalRef.current = setInterval(() => {
        setRelayStates((prev) => ({
          ...prev,
          3: step === 0,
          4: step !== 0,
        }));
        step = step === 0 ? 1 : 0;
      }, 700);
    } else {
      if (variasi2IntervalRef.current) {
        clearInterval(variasi2IntervalRef.current);
        variasi2IntervalRef.current = null;
        setRelayStates((prev) => ({ ...prev, 3: false, 4: false }));
        addLog("Variasi Mode 2 Dinonaktifkan", "info", "system", "Lampu 3 & 4 mati");
      }
    }

    return () => {
      if (variasi2IntervalRef.current) clearInterval(variasi2IntervalRef.current);
    };
  }, [variasi2]);

  // Core Actions
  const handleToggleRelay = (id: number) => {
    // If tweaking Lampu 1 or 2 manually, force Variasi 1 off
    if (variasi1 && (id === 1 || id === 2)) setVariasi1(false);
    // If tweaking Lampu 3 or 4 manually, force Variasi 2 off
    if (variasi2 && (id === 3 || id === 4)) setVariasi2(false);

    setRelayStates((prev) => {
      const nextState = !prev[id];
      addLog(
        `Lampu ${id} ${nextState ? "MENYALA" : "MATI"}`,
        "relay",
        "relay",
        `Manual Toggled (Relay Pin ${boardType === "ESP32" ? [23, 19, 18, 5][id - 1] : ["D1", "D2", "D3", "D4"][id - 1]})`
      );
      return { ...prev, [id]: nextState };
    });
  };

  const handleAllOn = () => {
    setVariasi1(false);
    setVariasi2(false);
    setRelayStates({ 1: true, 2: true, 3: true, 4: true });
    addLog("Semua Lampu dinyalakan", "relay", "relay", "All Relays set to HIGH/LOW (Active ON)");
  };

  const handleAllOff = () => {
    setVariasi1(false);
    setVariasi2(false);
    setRelayStates({ 1: false, 2: false, 3: false, 4: false });
    addLog("Semua Lampu dimatikan", "relay", "relay", "All Relays set to HIGH/HIGH (Active OFF)");
  };

  const handleSensorModify = (temp: number, humi: number) => {
    setTemperature(temp);
    setHumidity(humi);
    addLog(`DHE Sensor dimodifikasi`, "sensor", "sensor", `Suhu: ${temp}°C, Lembab: ${humi}%`);
  };

  // Convert seconds elapsed to formatted uptime string
  const formatUptimeStr = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Trigger commands received via voice processor
  const handleVoiceCommandAction = (commandCode: string) => {
    switch (commandCode) {
      case "/lampu1_on":
        if (variasi1) setVariasi1(false);
        setRelayStates((p) => ({ ...p, 1: true }));
        addLog("Lampu 1 MENYALA (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu1_off":
        if (variasi1) setVariasi1(false);
        setRelayStates((p) => ({ ...p, 1: false }));
        addLog("Lampu 1 MATI (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu2_on":
        if (variasi1) setVariasi1(false);
        setRelayStates((p) => ({ ...p, 2: true }));
        addLog("Lampu 2 MENYALA (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu2_off":
        if (variasi1) setVariasi1(false);
        setRelayStates((p) => ({ ...p, 2: false }));
        addLog("Lampu 2 MATI (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu3_on":
        if (variasi2) setVariasi2(false);
        setRelayStates((p) => ({ ...p, 3: true }));
        addLog("Lampu 3 MENYALA (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu3_off":
        if (variasi2) setVariasi2(false);
        setRelayStates((p) => ({ ...p, 3: false }));
        addLog("Lampu 3 MATI (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu4_on":
        if (variasi2) setVariasi2(false);
        setRelayStates((p) => ({ ...p, 4: true }));
        addLog("Lampu 4 MENYALA (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/lampu4_off":
        if (variasi2) setVariasi2(false);
        setRelayStates((p) => ({ ...p, 4: false }));
        addLog("Lampu 4 MATI (Perintah Suara)", "voice", "voice", "Alexa/Telegram Command OK");
        break;
      case "/all_on":
        handleAllOn();
        addLog("Seluruh Lampu MENYALA (Perintah Suara)", "voice", "voice");
        break;
      case "/all_off":
        handleAllOff();
        addLog("Seluruh Lampu MATI (Perintah Suara)", "voice", "voice");
        break;
      case "/variasi1_on":
        setVariasi2(false);
        setVariasi1(true);
        addLog("Variasi 1 Aktif (Perintah Suara)", "voice", "voice");
        break;
      case "/variasi2_on":
        setVariasi1(false);
        setVariasi2(true);
        addLog("Variasi 2 Aktif (Perintah Suara)", "voice", "voice");
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-[#070b19] radial-gradient-bg text-slate-100 p-4 md:p-8 font-sans transition-all selection:bg-brand/30">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Block with core connections */}
        <Header
          boardType={boardType}
          setBoardType={setBoardType}
          wifiSSID="HELLO"
          isOnline={isOnline}
          uptime={formatUptimeStr(uptimeSeconds)}
        />

        {/* Real-time Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Controls - 2 cols width on desktop */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ambient Gauges Card */}
            <DHTCard
              temperature={temperature}
              humidity={humidity}
              onSensorChange={handleSensorModify}
              history={dhtHistory}
            />

            {/* Individual Switches & Quick controls */}
            <RelayCard
              relayStates={relayStates}
              onToggle={handleToggleRelay}
              onAllOn={handleAllOn}
              onAllOff={handleAllOff}
              variasi1={variasi1}
              variasi2={variasi2}
              onToggleVariasi1={setVariasi1}
              onToggleVariasi2={setVariasi2}
              boardType={boardType}
            />
          </div>

          {/* Interactive Visualizations - 1 col width */}
          <div className="space-y-6">
            {/* Physical microchip visual indicator board */}
            <DeviceSimulator
              boardType={boardType}
              relayStates={relayStates}
              temperature={temperature}
              humidity={humidity}
              variasi1={variasi1}
              variasi2={variasi2}
              logs={logs}
            />

            {/* Voice Control Hub */}
            <VoiceController
              onCommandTrigger={handleVoiceCommandAction}
              temperature={temperature}
              humidity={humidity}
              addLog={(msg, type) => addLog(msg, type, "voice")}
            />

            {/* Active historical stream logs */}
            <ActivityLog
              logs={logs}
              onClearLogs={() => {
                setLogs([]);
                addLog("Log dibersihkan oleh pengguna", "system", "system");
              }}
            />
          </div>
        </div>

        {/* Footer Code Block section for reference */}
        <div className="mt-8">
          <ArduinoCodeViewer originalCode={ARDUINO_SOURCE_CODE} />
        </div>
      </div>
    </div>
  );
}
