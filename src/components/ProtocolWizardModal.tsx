"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  GitCompare,
  Sparkles,
  X,
} from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { DOMAIN_LABELS, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";
import BacsHelpLogo from "./BacsHelpLogo";

type AppCriterion =
  | "hvac"
  | "lighting"
  | "metering"
  | "motion_ot"
  | "outdoor_wireless"
  | "it_cloud";

type MediumCriterion = "any" | "serial_2wire" | "ethernet_ip" | "wireless";
type DistanceCriterion =
  | "short_20m"
  | "floor_100m"
  | "building_1200m"
  | "km_wan";
type LatencyCriterion =
  | "sub_ms"
  | "fast_10ms"
  | "building_500ms"
  | "telemetry_sec";

interface ProtocolWizardModalProps {
  isOpen: boolean;
  protocols: ProtocolDefinition[];
  locale: Locale;
  onClose: () => void;
  onSelectProtocol: (protocolId: string) => void;
  onCompareTop3: (protocolIds: string[]) => void;
}

interface ScoredProtocol {
  protocol: ProtocolDefinition;
  scorePct: number;
  why: { it: string; en: string };
  caveat: { it: string; en: string };
}

function scoreProtocol(
  p: ProtocolDefinition,
  app: AppCriterion,
  medium: MediumCriterion,
  distance: DistanceCriterion,
  latency: LatencyCriterion,
): ScoredProtocol {
  let pts = 20;

  // 1. Application affinity (+45 max)
  const appWeights: Record<AppCriterion, Record<string, number>> = {
    hvac: {
      "bacnet-ip": 45,
      "bacnet-mstp": 42,
      "modbus-tcp": 32,
      "modbus-rtu": 30,
      "knx-tp": 26,
      "knx-ip": 24,
      "opc-ua": 20,
    },
    lighting: {
      "dali-2": 48,
      "knx-tp": 40,
      "knx-ip": 34,
      "bacnet-ip": 22,
      "modbus-rtu": 16,
    },
    metering: {
      mbus: 48,
      "modbus-rtu": 40,
      "modbus-tcp": 36,
      lorawan: 28,
      "bacnet-ip": 20,
    },
    motion_ot: {
      ethercat: 48,
      profinet: 45,
      "ethernet-ip": 40,
      canopen: 36,
      "profibus-dp": 32,
      "io-link": 30,
    },
    outdoor_wireless: {
      lorawan: 48,
      lora: 44,
      mqtt: 34,
      mbus: 24,
    },
    it_cloud: {
      "opc-ua": 46,
      mqtt: 45,
      "bacnet-ip": 32,
      "modbus-tcp": 30,
      "knx-ip": 26,
    },
  };
  pts += appWeights[app][p.id] ?? 6;

  // 2. Physical Medium (+22 max, -18 mismatch)
  const isSerial2Wire = [
    "modbus-rtu",
    "bacnet-mstp",
    "knx-tp",
    "dali-2",
    "mbus",
    "profibus-dp",
    "canopen",
    "io-link",
  ].includes(p.id);
  const isEthernetIp = [
    "modbus-tcp",
    "bacnet-ip",
    "knx-ip",
    "opc-ua",
    "profinet",
    "ethercat",
    "ethernet-ip",
    "mqtt",
  ].includes(p.id);
  const isWireless = ["lora", "lorawan"].includes(p.id);

  if (medium === "any") {
    pts += 15;
  } else if (medium === "serial_2wire") {
    pts += isSerial2Wire ? 22 : -18;
  } else if (medium === "ethernet_ip") {
    pts += isEthernetIp ? 22 : -18;
  } else if (medium === "wireless") {
    pts += isWireless ? 22 : p.id === "mbus" || p.id === "mqtt" ? 10 : -20;
  }

  // 3. Distance (+15 max)
  if (distance === "short_20m") {
    pts += p.id === "io-link" ? 15 : 11;
  } else if (distance === "floor_100m") {
    pts += isEthernetIp || isSerial2Wire ? 14 : 8;
  } else if (distance === "building_1200m") {
    if (
      ["modbus-rtu", "bacnet-mstp", "knx-tp", "mbus", "profibus-dp", "canopen"].includes(
        p.id,
      )
    ) {
      pts += 15;
    } else if (isEthernetIp) {
      pts += 12; // switch/fibra su campus
    } else if (isWireless) {
      pts += 13;
    } else {
      pts += 4; // dali 300m, io-link 20m
    }
  } else if (distance === "km_wan") {
    if (["lorawan", "lora", "mqtt"].includes(p.id)) {
      pts += 16;
    } else if (["opc-ua", "bacnet-ip", "modbus-tcp"].includes(p.id)) {
      pts += 8; // over VPN/WAN
    } else {
      pts -= 16;
    }
  }

  // 4. Latency / Determinism (+18 max)
  if (latency === "sub_ms") {
    if (p.id === "ethercat") pts += 20;
    else if (["profinet", "canopen", "io-link"].includes(p.id)) pts += 13;
    else if (p.id === "ethernet-ip") pts += 9;
    else pts -= 14;
  } else if (latency === "fast_10ms") {
    if (["profinet", "ethernet-ip", "profibus-dp", "canopen", "ethercat", "io-link"].includes(p.id))
      pts += 17;
    else if (["modbus-tcp", "opc-ua"].includes(p.id)) pts += 10;
    else pts -= 5;
  } else if (latency === "building_500ms") {
    if (
      ["bacnet-ip", "bacnet-mstp", "knx-tp", "knx-ip", "dali-2", "modbus-rtu", "modbus-tcp", "mbus"].includes(
        p.id,
      )
    ) {
      pts += 16;
    } else {
      pts += 8;
    }
  } else if (latency === "telemetry_sec") {
    if (["mqtt", "opc-ua", "lorawan", "lora", "mbus", "modbus-tcp", "bacnet-ip"].includes(p.id)) {
      pts += 16;
    } else {
      pts += 6;
    }
  }

  const scorePct = Math.max(15, Math.min(99, Math.round(pts)));

  return {
    protocol: p,
    scorePct,
    why: p.specs.whenToChoose,
    caveat: p.specs.cons[0] ?? {
      it: "Verificare cablaggio e indirizzamento in messa in servizio.",
      en: "Verify physical wiring and addressing during commissioning.",
    },
  };
}

export default function ProtocolWizardModal({
  isOpen,
  protocols,
  locale,
  onClose,
  onSelectProtocol,
  onCompareTop3,
}: ProtocolWizardModalProps) {
  const [app, setApp] = useState<AppCriterion>("hvac");
  const [medium, setMedium] = useState<MediumCriterion>("any");
  const [distance, setDistance] = useState<DistanceCriterion>("building_1200m");
  const [latency, setLatency] = useState<LatencyCriterion>("building_500ms");

  const ranked = useMemo(() => {
    return protocols
      .map((p) => scoreProtocol(p, app, medium, distance, latency))
      .sort((a, b) => b.scorePct - a.scorePct)
      .slice(0, 3);
  }, [protocols, app, medium, distance, latency]);

  if (!isOpen) return null;

  const appOptions: Array<{ id: AppCriterion; it: string; en: string }> = [
    { id: "hvac", it: "HVAC, UTA & Centrali", en: "HVAC, AHU & Plant" },
    { id: "lighting", it: "Illuminazione & Stanze", en: "Lighting & Rooms" },
    { id: "metering", it: "Contabilizzazione Energia", en: "Energy & Utility Metering" },
    { id: "motion_ot", it: "Macchine, Robot & Drive", en: "Machines, Motion & Drives" },
    { id: "outdoor_wireless", it: "Sensori Esterni / Batteria", en: "Outdoor / Battery Sensors" },
    { id: "it_cloud", it: "SCADA, MES & Cloud IIoT", en: "SCADA, MES & IIoT Cloud" },
  ];

  const mediumOptions: Array<{ id: MediumCriterion; it: string; en: string }> = [
    { id: "any", it: "Qualsiasi mezzo", en: "Any medium" },
    { id: "serial_2wire", it: "Doppino / 2-3 fili", en: "Twisted pair / 2-3 wire" },
    { id: "ethernet_ip", it: "Ethernet / Rete IP", en: "Ethernet / IP LAN" },
    { id: "wireless", it: "Radio / Senza fili", en: "Wireless / RF" },
  ];

  const distanceOptions: Array<{ id: DistanceCriterion; it: string; en: string }> = [
    { id: "short_20m", it: "≤ 20 m (Bordo macchina)", en: "≤ 20 m (Machine zone)" },
    { id: "floor_100m", it: "≤ 100 m (Piano / Quadro)", en: "≤ 100 m (Floor / Panel)" },
    { id: "building_1200m", it: "100 – 1200 m (Edificio)", en: "100 – 1200 m (Building)" },
    { id: "km_wan", it: "Km / Campus / Cloud WAN", en: "Km / Campus / Cloud WAN" },
  ];

  const latencyOptions: Array<{ id: LatencyCriterion; it: string; en: string }> = [
    { id: "sub_ms", it: "< 1 ms (Assi isocroni)", en: "< 1 ms (Isochronous)" },
    { id: "fast_10ms", it: "1 – 20 ms (PLC / I/O)", en: "1 – 20 ms (PLC / I/O)" },
    { id: "building_500ms", it: "50 – 500 ms (BMS / Luci)", en: "50 – 500 ms (BMS / Lights)" },
    { id: "telemetry_sec", it: "Secondi / Minuti (Telemetry)", en: "Seconds / Mins (Telemetry)" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-3 py-4 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] shadow-2xl animate-pop-in my-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/60 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-500">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm sm:text-base font-bold text-[var(--bp-text)]">
                  {locale === "it"
                    ? "Wizard di Scelta: Quale protocollo scelgo?"
                    : "Protocol Selection Wizard: Which One Fits Best?"}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-mono-tech text-[9.5px] font-bold text-blue-500">
                  <Sparkles className="h-2.5 w-2.5" />
                  TOP 3 MATCH
                </span>
              </div>
              <p className="text-[11px] text-[var(--bp-text-muted)]">
                {locale === "it"
                  ? "Imposta 4 criteri di progetto e scopri subito i 3 protocolli più adatti tra i 18 in catalogo."
                  : "Set 4 engineering requirements to rank the best 3 protocols out of the 18 in catalog."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)] p-1.5 text-[var(--bp-text-muted)] hover:border-blue-500 hover:text-[var(--bp-text)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 max-h-[74vh] overflow-y-auto space-y-5">
          {/* 4 Criteria Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* 1. Application */}
            <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3.5">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-blue-500 mb-2">
                1. {locale === "it" ? "APPLICAZIONE / IMPIANTO" : "APPLICATION / SYSTEM"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {appOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setApp(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      app === opt.id
                        ? "bg-[#2563eb] border-blue-500 text-white"
                        : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                    }`}
                  >
                    {opt[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Physical Medium */}
            <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3.5">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-emerald-500 mb-2">
                2. {locale === "it" ? "MEZZO FISICO / CABLAGGIO" : "PHYSICAL MEDIUM"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {mediumOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMedium(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      medium === opt.id
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                    }`}
                  >
                    {opt[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Distance */}
            <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3.5">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-2">
                3. {locale === "it" ? "DISTANZA MASSIMA" : "MAX DISTANCE"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {distanceOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDistance(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      distance === opt.id
                        ? "bg-amber-600 border-amber-500 text-white"
                        : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                    }`}
                  >
                    {opt[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Latency */}
            <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3.5">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-purple-500 mb-2">
                4. {locale === "it" ? "LATENZA & DETERMINISMO" : "LATENCY & DETERMINISM"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {latencyOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLatency(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      latency === opt.id
                        ? "bg-purple-600 border-purple-500 text-white"
                        : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                    }`}
                  >
                    {opt[locale]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Top 3 Ranked Results */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-[var(--bp-text)]">
                {locale === "it"
                  ? "TOP 3 PROTOCOLLI CONSIGLIATI PER IL TUO PROGETTO"
                  : "TOP 3 RECOMMENDED PROTOCOLS FOR YOUR PROJECT"}
              </div>
              <button
                type="button"
                onClick={() => {
                  onCompareTop3(ranked.map((r) => r.protocol.id));
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/45 bg-blue-600/15 px-3 py-1 font-mono-tech text-[10.5px] font-bold text-blue-500 hover:bg-[#2563eb] hover:text-white transition-colors"
              >
                <GitCompare className="h-3.5 w-3.5" />
                {locale === "it"
                  ? "Confronta i Top 3 nella Matrice"
                  : "Compare Top 3 in Matrix"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ranked.map((item, idx) => {
                const style = SEMANTIC_COLOR_STYLES[item.protocol.accent];
                return (
                  <div
                    key={item.protocol.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                      idx === 0
                        ? "border-emerald-500/50 bg-emerald-500/8 shadow-sm"
                        : "border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/60"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold uppercase border ${style.bgClass} ${style.borderClass} ${style.textClass}`}
                        >
                          #{idx + 1} · {t(DOMAIN_LABELS[item.protocol.primaryDomain], locale)}
                        </span>
                        <span className="font-mono-tech text-xs font-bold text-emerald-500">
                          {item.scorePct}% match
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-sm font-bold text-[var(--bp-text)]">
                        {item.protocol.name}
                      </h3>
                      <div className="font-mono-tech text-[10px] text-[var(--bp-text-muted)] mt-0.5">
                        {item.protocol.specs.speed} · {item.protocol.specs.maxDistance}
                      </div>

                      <div className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-snug text-[var(--bp-text)]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500 mt-0.5" />
                        <span>{t(item.why, locale)}</span>
                      </div>

                      <div className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-snug text-[var(--bp-text-muted)]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                        <span>{t(item.caveat, locale)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectProtocol(item.protocol.id);
                        onClose();
                      }}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#2563eb] px-3 py-1.5 font-mono-tech text-[10.5px] font-bold text-white hover:bg-blue-500 transition-colors"
                    >
                      {locale === "it" ? "Apri Simulazione 5 Step" : "Open 5-Step Simulation"}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/50 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <BacsHelpLogo size="sm" showSubtitle={false} />
            <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
              {locale === "it"
                ? "Motore decisionale BacsHelp · Giuliano Molon"
                : "BacsHelp decision engine · Giuliano Molon"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--bp-text)] hover:border-blue-500"
          >
            {locale === "it" ? "Chiudi" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
