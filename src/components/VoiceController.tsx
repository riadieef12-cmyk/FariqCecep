import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, HelpCircle, CornerDownRight, Play, AlertCircle } from "lucide-react";
import { ActivityLog } from "../types";

interface VoiceControllerProps {
  onCommandTrigger: (command: string) => void;
  temperature: number;
  humidity: number;
  addLog: (msg: string, type: "voice" | "system" | "relay" | "sensor") => void;
}

export default function VoiceController({
  onCommandTrigger,
  temperature,
  humidity,
  addLog,
}: VoiceControllerProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognitionError, setRecognitionError] = useState("");
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Ready-to-go quick-test buttons mimicking speech phrases
  const voicePresets = [
    { label: "Nyalakan Lampu 1 🔥", phrase: "nyalakan lampu 1" },
    { label: "Matikan Lampu 1 ❌", phrase: "matikan lampu 1" },
    { label: "Nyalakan Lampu 2 🔥", phrase: "nyalakan lampu 2" },
    { label: "Matikan Lampu 2 ❌", phrase: "matikan lampu 2" },
    { label: "Nyalakan Semua Lampu 💡", phrase: "nyalakan semua" },
    { label: "Matikan Semua Lampu 🔌", phrase: "matikan semua" },
    { label: "Nyalakan Variasi 1 ✨", phrase: "nyalakan variasi 1" },
    { label: "Nyalakan Variasi 2 ✨", phrase: "nyalakan variasi 2" },
    { label: "Cek Suhu Ruangan 🌡️", phrase: "cek suhu" },
    { label: "Cek Kelembaban 💧", phrase: "cek kelembapan" },
  ];

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = "id-ID"; // Configured for Indonesian language as in Arduino text
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
        setRecognitionError("");
        setTranscript("Mendengarkan... Silakan bicara dalam Bahasa Indonesia.");
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        setTranscript(resultText);
        handleVoiceCommand(resultText);
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error", event);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setRecognitionError(
            "Izin mikrofon ditolak. Anda bisa menggunakan tombol simulasi suara di bawah!"
          );
        } else {
          setRecognitionError(`Gagal membaca suara (${event.error}).`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Text-to-Speech Vocal Feedback
  const speakConfirmation = (text: string) => {
    if ("speechSynthesis" in window) {
      // Clear any pending speech
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = 1.0;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Central Command Parser translating voice requests into actual states
  const handleVoiceCommand = (text: string) => {
    const textLower = text.toLowerCase();
    addLog(`Suara Terdeteksi: "${text}"`, "voice");

    let speechReply = "";

    // 1. Lampu nyala / hidup
    if (textLower.includes("nyalakan lampu") || textLower.includes("hidupkan lampu")) {
      if (textLower.includes("1") || textLower.includes("satu")) {
        onCommandTrigger("/lampu1_on");
        speechReply = "Lampu satu dinyalakan";
      } else if (textLower.includes("2") || textLower.includes("dua")) {
        onCommandTrigger("/lampu2_on");
        speechReply = "Lampu dua dinyalakan";
      } else if (textLower.includes("3") || textLower.includes("tiga")) {
        onCommandTrigger("/lampu3_on");
        speechReply = "Lampu tiga dinyalakan";
      } else if (textLower.includes("4") || textLower.includes("empat")) {
        onCommandTrigger("/lampu4_on");
        speechReply = "Lampu empat dinyalakan";
      } else {
        onCommandTrigger("/all_on");
        speechReply = "Semua lampu telah dinyalakan";
      }
    }
    // 2. Lampu mati / padam
    else if (textLower.includes("matikan lampu") || textLower.includes("padamkan lampu")) {
      if (textLower.includes("1") || textLower.includes("satu")) {
        onCommandTrigger("/lampu1_off");
        speechReply = "Lampu satu dimatikan";
      } else if (textLower.includes("2") || textLower.includes("dua")) {
        onCommandTrigger("/lampu2_off");
        speechReply = "Lampu dua dimatikan";
      } else if (textLower.includes("3") || textLower.includes("tiga")) {
        onCommandTrigger("/lampu3_off");
        speechReply = "Lampu tiga dimatikan";
      } else if (textLower.includes("4") || textLower.includes("empat")) {
        onCommandTrigger("/lampu4_off");
        speechReply = "Lampu empat dimatikan";
      } else {
        onCommandTrigger("/all_off");
        speechReply = "Semua lampu telah dimatikan";
      }
    }
    // 3. Bulk Command triggers
    else if (textLower.includes("nyalakan semua") || textLower.includes("hidupkan semua")) {
      onCommandTrigger("/all_on");
      speechReply = "Semua lampu diaktifkan";
    } else if (textLower.includes("matikan semua") || textLower.includes("padamkan semua")) {
      onCommandTrigger("/all_off");
      speechReply = "Semua lampu dinonaktifkan";
    }
    // 4. Variasi
    else if (textLower.includes("nyalakan variasi 1") || textLower.includes("nyatanya variasi satu")) {
      onCommandTrigger("/variasi1_on");
      speechReply = "Mode variasi satu kini aktif";
    } else if (textLower.includes("nyalakan variasi 2") || textLower.includes("nyatanya variasi dua")) {
      onCommandTrigger("/variasi2_on");
      speechReply = "Mode variasi dua kini aktif";
    }
    // 5. Sensor readings
    else if (
      textLower.includes("berapa temperatur") ||
      textLower.includes("berapa suhu") ||
      textLower.includes("cek suhu")
    ) {
      speechReply = `Suhu ruangan saat ini adalah ${temperature.toFixed(1)} derajat Celcius`;
    } else if (
      textLower.includes("berapa kelembaban") ||
      textLower.includes("berapa kelembapan") ||
      textLower.includes("cek kelembaban") ||
      textLower.includes("cek kelembapan")
    ) {
      speechReply = `Kelembaban udara saat ini adalah ${humidity.toFixed(0)} persen`;
    } else {
      addLog(`Perintah suara tidak dikenali: "${text}"`, "system");
      speechReply = "Maaf, perintah tidak dikenal. Cobalah katakan: Nyalakan Lampu Satu, atau Cek Suhu.";
    }

    if (speechReply) {
      setTimeout(() => {
        speakConfirmation(speechReply);
        addLog(`Asisten Suara: "${speechReply}"`, "system");
      }, 500);
    }
  };

  const toggleListening = () => {
    if (!speechSupported) return;

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
      }
    }
  };

  return (
    <div className="glass rounded-[2rem] p-6 flex flex-col justify-between h-full select-none">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#6D5EF5]/15 text-[#6D5EF5] border border-[#6D5EF5]/20 rounded-lg">
              <Mic className="w-4 h-4" />
            </span>
            <h2 className="text-xs font-bold text-slate-300 tracking-wider uppercase">
              Voice Control Asisten
            </h2>
          </div>
          <span className="text-[9px] bg-slate-950/60 text-slate-400 border border-[#6D5EF5]/15 font-bold px-2.5 py-0.5 rounded-full">
            OFFLINE STT (id-ID)
          </span>
        </div>

        {/* Action Microphone block */}
        <div className="flex flex-col items-center justify-center p-6 border border-dashed border-[#6D5EF5]/25 rounded-2xl bg-slate-950/40 mb-5 relative">
          {isListening && (
            <div className="absolute inset-0 bg-[#6D5EF5]/10 rounded-2xl flex items-center justify-center pointer-events-none overflow-hidden">
              <div className="absolute w-24 h-24 rounded-full bg-brand/15 animate-ping" />
              <div className="absolute w-36 h-36 rounded-full bg-brand/10 animate-pulse" />
            </div>
          )}

          <button
            onClick={toggleListening}
            disabled={!speechSupported}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg relative z-10 cursor-pointer ${
              !speechSupported
                ? "bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed"
                : isListening
                ? "bg-rose-500 text-white shadow-rose-950/40 glow-accent"
                : "bg-[#6D5EF5] text-white hover:bg-brand-hover glow-accent shadow-brand/25"
            }`}
          >
            {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </button>

          <p className="mt-4 text-xs font-bold text-slate-300 text-center relative z-10">
            {isListening ? "Mendengarkan Bicara..." : "Tekan Mikrofon untuk Bicara"}
          </p>

          {/* Transcript bubble */}
          {transcript && (
            <div className="mt-4 p-3 bg-slate-950/90 border border-[#6D5EF5]/20 rounded-xl text-xs w-full text-center font-medium text-white shadow-xl relative z-10 animate-fadeIn">
              <span className="text-[9px] font-bold text-[#6D5EF5] block uppercase tracking-wider mb-0.5">
                Kalimat Suara
              </span>
              "{transcript}"
            </div>
          )}

          {recognitionError && (
            <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex gap-2 items-start text-left relative z-10 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{recognitionError}</span>
            </div>
          )}

          {!speechSupported && (
            <div className="mt-3 p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-[11px] font-medium text-center relative z-10">
              Voice API diblokir browser/iframe. Gunakan panel tombol cepat di bawah!
            </div>
          )}
        </div>

        {/* Preset Command Simulator (Highly responsive soundboard clicker) */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 block mb-2.5 uppercase tracking-widest">
            Simulasi Perintah Suara (Instant Test)
          </span>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {voicePresets.map((preset, index) => (
              <button
                key={index}
                onClick={() => {
                  setTranscript(preset.phrase);
                  handleVoiceCommand(preset.phrase);
                }}
                className="text-left bg-slate-950/20 hover:bg-[#6D5EF5]/10 hover:border-[#6D5EF5]/35 border border-[#6D5EF5]/10 p-2 rounded-xl text-slate-300 text-[11px] font-semibold flex items-center justify-between transition-all group cursor-pointer"
              >
                <span className="truncate group-hover:text-white transition-colors">
                  {preset.label}
                </span>
                <Play className="w-2.5 h-2.5 text-slate-500 group-hover:text-[#6D5EF5] group-hover:fill-[#6D5EF5] shrink-0 ml-1 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#6D5EF5]/10 flex items-center justify-between text-[11px] text-slate-400 font-medium">
        <span className="flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#6D5EF5]" />
          Mendukung perintah suara bahasa Indonesia.
        </span>
      </div>
    </div>
  );
}
