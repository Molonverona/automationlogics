import { BUILDING_PROTOCOLS } from "./building";
import { INDUSTRIAL_PROTOCOLS } from "./industrial";
import { SERIAL_HYBRID_PROTOCOLS } from "./serial-hybrid";
import { WIRELESS_PROTOCOLS } from "./wireless";
import type { ProtocolDefinition, SemanticColor } from "@/types/protocol";

export const PROTOCOLS: ProtocolDefinition[] = [
  // Core requested + natural order starting with Modbus RTU / TCP
  SERIAL_HYBRID_PROTOCOLS[0], // Modbus RTU
  SERIAL_HYBRID_PROTOCOLS[1], // Modbus TCP
  BUILDING_PROTOCOLS[0],      // BACnet MS/TP
  BUILDING_PROTOCOLS[1],      // BACnet/IP
  BUILDING_PROTOCOLS[2],      // KNX TP
  BUILDING_PROTOCOLS[3],      // KNXnet/IP
  BUILDING_PROTOCOLS[4],      // DALI / DALI-2 (extra Building)
  BUILDING_PROTOCOLS[5],      // M-Bus / wM-Bus (extra Building)
  WIRELESS_PROTOCOLS[0],      // LoRa (PHY)
  WIRELESS_PROTOCOLS[1],      // LoRaWAN
  SERIAL_HYBRID_PROTOCOLS[2], // MQTT (extra IIoT)
  SERIAL_HYBRID_PROTOCOLS[3], // OPC UA
  INDUSTRIAL_PROTOCOLS[0],    // PROFIBUS DP
  INDUSTRIAL_PROTOCOLS[1],    // PROFINET
  INDUSTRIAL_PROTOCOLS[2],    // EtherCAT
  INDUSTRIAL_PROTOCOLS[3],    // IO-Link (extra Industrial)
  INDUSTRIAL_PROTOCOLS[4],    // EtherNet/IP (extra Industrial)
  INDUSTRIAL_PROTOCOLS[5],    // CANopen (extra Industrial)
];

export const SEMANTIC_COLOR_STYLES: Record<
  SemanticColor,
  {
    hex: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  blue: {
    hex: "#3b82f6",
    bgClass: "bg-blue-500/12",
    borderClass: "border-blue-500/40",
    textClass: "text-blue-600 dark:text-blue-400",
    badgeClass: "bg-blue-500 text-white",
    dotClass: "bg-blue-500",
  },
  green: {
    hex: "#10b981",
    bgClass: "bg-emerald-500/12",
    borderClass: "border-emerald-500/40",
    textClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass: "bg-emerald-500 text-white",
    dotClass: "bg-emerald-500",
  },
  amber: {
    hex: "#f59e0b",
    bgClass: "bg-amber-500/12",
    borderClass: "border-amber-500/40",
    textClass: "text-amber-600 dark:text-amber-400",
    badgeClass: "bg-amber-500 text-slate-950",
    dotClass: "bg-amber-500",
  },
  purple: {
    hex: "#a855f7",
    bgClass: "bg-purple-500/12",
    borderClass: "border-purple-500/40",
    textClass: "text-purple-600 dark:text-purple-400",
    badgeClass: "bg-purple-500 text-white",
    dotClass: "bg-purple-500",
  },
  cyan: {
    hex: "#06b6d4",
    bgClass: "bg-cyan-500/12",
    borderClass: "border-cyan-500/40",
    textClass: "text-cyan-600 dark:text-cyan-400",
    badgeClass: "bg-cyan-500 text-slate-950",
    dotClass: "bg-cyan-500",
  },
  rose: {
    hex: "#f43f5e",
    bgClass: "bg-rose-500/12",
    borderClass: "border-rose-500/40",
    textClass: "text-rose-600 dark:text-rose-400",
    badgeClass: "bg-rose-500 text-white",
    dotClass: "bg-rose-500",
  },
};

export function getProtocolById(id: string): ProtocolDefinition {
  return PROTOCOLS.find((p) => p.id === id) ?? PROTOCOLS[0];
}
