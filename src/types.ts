export interface DHTReading {
  temp: number;
  humi: number;
  timestamp: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "relay" | "voice" | "sensor" | "system" | "error";
  category: "relay" | "sensor" | "voice" | "system";
  details?: string;
}

export interface RelayConfig {
  id: number;
  name: string;
  pinEsp32: number;
  pinEsp8266: string;
  icon: string;
  purpose: string;
}

export interface PresetVariasi {
  id: number;
  name: string;
  description: string;
  relays: number[];
  intervalMs: number;
}
