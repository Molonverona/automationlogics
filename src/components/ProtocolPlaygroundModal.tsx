"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calculator,
  Check,
  Copy,
  Cpu,
  Gauge,
  Lightbulb,
  Network,
  Radio,
  Sparkles,
  X,
} from "lucide-react";
import type { Locale } from "@/types/protocol";
import BacsHelpLogo from "./BacsHelpLogo";

export type PlaygroundTabId =
  | "modbus"
  | "knx"
  | "dali"
  | "lora"
  | "bacnet"
  | "industrial";

interface ProtocolPlaygroundModalProps {
  isOpen: boolean;
  initialProtocolId?: string;
  locale: Locale;
  onClose: () => void;
  onSelectProtocol?: (protocolId: string) => void;
}

function mapProtocolToTab(protocolId?: string): PlaygroundTabId {
  switch (protocolId) {
    case "modbus-rtu":
    case "modbus-tcp":
    case "mbus":
      return "modbus";
    case "knx-tp":
    case "knx-ip":
      return "knx";
    case "dali-2":
      return "dali";
    case "lora":
    case "lorawan":
    case "mqtt":
      return "lora";
    case "bacnet-mstp":
    case "bacnet-ip":
    case "opc-ua":
      return "bacnet";
    case "profibus-dp":
    case "profinet":
    case "ethercat":
    case "io-link":
    case "ethernet-ip":
    case "canopen":
      return "industrial";
    default:
      return "modbus";
  }
}

function toHex(bytes: number[]): string {
  return bytes
    .map((b) => (b & 0xff).toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

/** Exact Modbus RTU CRC-16 (polynomial 0xA001, init 0xFFFF, little-endian [Lo, Hi]) */
function computeModbusCrc16(data: number[]): [number, number] {
  let crc = 0xffff;
  for (const byte of data) {
    crc ^= byte & 0xff;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x0001) !== 0) {
        crc = (crc >>> 1) ^ 0xa001;
      } else {
        crc = crc >>> 1;
      }
    }
  }
  return [crc & 0xff, (crc >>> 8) & 0xff];
}

/** Exact KNX DPT 9.001 2-byte Float16 encoding: V = (0.01 * M) * 2^E */
function encodeKnxDpt9(celsius: number): [number, number] {
  let v = Math.round(celsius * 100);
  let e = 0;
  while (v < -2048 || v > 2047) {
    v = Math.round(v / 2);
    e++;
    if (e >= 15) break;
  }
  const sign = v < 0 ? 1 : 0;
  const mantissa = v < 0 ? (v + 2048) & 0x7ff : v & 0x7ff;
  const word = ((sign & 1) << 15) | ((e & 0x0f) << 11) | mantissa;
  return [(word >>> 8) & 0xff, word & 0xff];
}

export default function ProtocolPlaygroundModal({
  isOpen,
  initialProtocolId,
  locale,
  onClose,
  onSelectProtocol,
}: ProtocolPlaygroundModalProps) {
  const [activeTab, setActiveTab] = useState<PlaygroundTabId>(() =>
    mapProtocolToTab(initialProtocolId),
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(mapProtocolToTab(initialProtocolId));
    }
  }, [isOpen, initialProtocolId]);

  // ---------------- TAB 1: MODBUS STATE ----------------
  const [mbSlave, setMbSlave] = useState<number>(1);
  const [mbFc, setMbFc] = useState<number>(0x03);
  const [mbAddr, setMbAddr] = useState<number>(100);
  const [mbQtyOrVal, setMbQtyOrVal] = useState<number>(2);
  const [mbBaud, setMbBaud] = useState<number>(19200);
  const [mbTxId, setMbTxId] = useState<number>(1);

  // ---------------- TAB 2: KNX STATE ----------------
  const [knxArea, setKnxArea] = useState<number>(1);
  const [knxLine, setKnxLine] = useState<number>(1);
  const [knxDev, setKnxDev] = useState<number>(10);
  const [knxMain, setKnxMain] = useState<number>(1);
  const [knxMid, setKnxMid] = useState<number>(2);
  const [knxSub, setKnxSub] = useState<number>(3);
  const [knxDpt, setKnxDpt] = useState<"1.001" | "5.001" | "9.001">("9.001");
  const [knxBool, setKnxBool] = useState<boolean>(true);
  const [knxPct, setKnxPct] = useState<number>(75);
  const [knxTemp, setKnxTemp] = useState<number>(21.5);

  // ---------------- TAB 3: DALI-2 STATE ----------------
  const [daliLevel, setDaliLevel] = useState<number>(185);
  const [daliTargetType, setDaliTargetType] = useState<
    "short" | "group" | "broadcast"
  >("short");
  const [daliAddr, setDaliAddr] = useState<number>(5);
  const [daliMode, setDaliMode] = useState<"dapc" | "scene" | "status">("dapc");
  const [daliScene, setDaliScene] = useState<number>(1);
  const [daliKelvin, setDaliKelvin] = useState<number>(4000);

  // ---------------- TAB 4: LORA / LORAWAN STATE ----------------
  const [loraSf, setLoraSf] = useState<number>(7);
  const [loraBw, setLoraBw] = useState<125 | 250 | 500>(125);
  const [loraCr, setLoraCr] = useState<1 | 2 | 3 | 4>(1);
  const [loraPayload, setLoraPayload] = useState<number>(16);
  const [loraIncludeWanHdr, setLoraIncludeWanHdr] = useState<boolean>(true);

  // ---------------- TAB 5: BACNET STATE ----------------
  const [bacObjType, setBacObjType] = useState<number>(0); // 0 = AI
  const [bacInstance, setBacInstance] = useState<number>(101);
  const [bacPortDec, setBacPortDec] = useState<number>(47808);
  const [bacBaud, setBacBaud] = useState<number>(38400);
  const [bacActiveMasters, setBacActiveMasters] = useState<number>(8);
  const [bacMaxMaster, setBacMaxMaster] = useState<number>(127);

  // ---------------- TAB 6: INDUSTRIAL STATE ----------------
  const [indProto, setIndProto] = useState<
    "ethercat" | "profinet" | "ethernet-ip" | "profibus" | "canopen" | "iolink"
  >("ethercat");
  const [indNodes, setIndNodes] = useState<number>(16);
  const [indBytesPerNode, setIndBytesPerNode] = useState<number>(8);
  const [indSerialBaud, setIndSerialBaud] = useState<number>(1500); // kbps

  const handleCopy = (key: string, value: string) => {
    try {
      navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // ignore clipboard restriction
    }
  };

  // ---------------- COMPUTED: MODBUS ----------------
  const modbusCalc = useMemo(() => {
    const slave = Math.max(0, Math.min(247, Math.floor(mbSlave || 0)));
    const addr = Math.max(0, Math.min(65535, Math.floor(mbAddr || 0)));
    let payloadWord = Math.max(0, Math.min(65535, Math.floor(mbQtyOrVal || 0)));
    if (mbFc <= 0x04) {
      payloadWord = Math.max(1, Math.min(125, payloadWord));
    } else if (mbFc === 0x05) {
      payloadWord = payloadWord > 0 ? 0xff00 : 0x0000;
    }

    const pdu = [
      mbFc & 0xff,
      (addr >>> 8) & 0xff,
      addr & 0xff,
      (payloadWord >>> 8) & 0xff,
      payloadWord & 0xff,
    ];
    const rtuBody = [slave, ...pdu];
    const [crcLo, crcHi] = computeModbusCrc16(rtuBody);
    const rtuBytes = [...rtuBody, crcLo, crcHi];

    const tx = Math.max(0, Math.min(65535, Math.floor(mbTxId || 0)));
    const mbapLen = 1 + pdu.length; // UnitID + PDU
    const tcpBytes = [
      (tx >>> 8) & 0xff,
      tx & 0xff,
      0x00,
      0x00,
      (mbapLen >>> 8) & 0xff,
      mbapLen & 0xff,
      slave,
      ...pdu,
    ];

    const rawT35Ms = ((3.5 * 11) / mbBaud) * 1000;
    const specT35Ms = mbBaud > 19200 ? 1.75 : rawT35Ms;
    const frameDurationMs = ((rtuBytes.length * 11) / mbBaud) * 1000 + specT35Ms;

    const regPrefix =
      mbFc === 0x01 || mbFc === 0x05
        ? 1
        : mbFc === 0x02
        ? 10001
        : mbFc === 0x04
        ? 30001
        : 40001;

    return {
      rtuBytes,
      rtuHex: toHex(rtuBytes),
      tcpBytes,
      tcpHex: toHex(tcpBytes),
      crcLo,
      crcHi,
      rawT35Ms,
      specT35Ms,
      frameDurationMs,
      logicalRegister: regPrefix + addr,
    };
  }, [mbSlave, mbFc, mbAddr, mbQtyOrVal, mbBaud, mbTxId]);

  // ---------------- COMPUTED: KNX ----------------
  const knxCalc = useMemo(() => {
    const a = Math.max(0, Math.min(15, Math.floor(knxArea || 0)));
    const l = Math.max(0, Math.min(15, Math.floor(knxLine || 0)));
    const d = Math.max(0, Math.min(255, Math.floor(knxDev || 0)));
    const physWord = (a << 12) | (l << 8) | d;

    const m = Math.max(0, Math.min(31, Math.floor(knxMain || 0)));
    const mid = Math.max(0, Math.min(7, Math.floor(knxMid || 0)));
    const s = Math.max(0, Math.min(255, Math.floor(knxSub || 0)));
    const gaWord = (m << 11) | (mid << 8) | s;
    const twoLevelSub = (mid << 8) | s;

    let apciAndData: number[];
    let npduLen: number;
    let decodedNote: string;

    if (knxDpt === "1.001") {
      apciAndData = [0x00, 0x80 | (knxBool ? 1 : 0)];
      npduLen = 1;
      decodedNote = knxBool ? "DPT 1.001 = 1 (ON)" : "DPT 1.001 = 0 (OFF)";
    } else if (knxDpt === "5.001") {
      const scaled = Math.round(
        (Math.max(0, Math.min(100, knxPct)) * 255) / 100,
      );
      apciAndData = [0x00, 0x80, scaled];
      npduLen = 2;
      decodedNote = `DPT 5.001 = ${Math.round(knxPct)}% (0x${scaled
        .toString(16)
        .toUpperCase()
        .padStart(2, "0")} = ${scaled}/255)`;
    } else {
      const [hi, lo] = encodeKnxDpt9(knxTemp);
      apciAndData = [0x00, 0x80, hi, lo];
      npduLen = 3;
      decodedNote = `DPT 9.001 = ${knxTemp.toFixed(1)} °C (0x${hi
        .toString(16)
        .toUpperCase()
        .padStart(2, "0")} 0x${lo.toString(16).toUpperCase().padStart(2, "0")})`;
    }

    const header = [
      0xbc,
      (physWord >>> 8) & 0xff,
      physWord & 0xff,
      (gaWord >>> 8) & 0xff,
      gaWord & 0xff,
      0xe0 | (npduLen & 0x0f),
    ];
    const withoutBcc = [...header, ...apciAndData];
    const xorVal = withoutBcc.reduce((acc, b) => acc ^ b, 0);
    const bcc = ~xorVal & 0xff;
    const fullTelegram = [...withoutBcc, bcc];

    return {
      physWord,
      physHex: `0x${physWord.toString(16).toUpperCase().padStart(4, "0")}`,
      gaWord,
      gaHex: `0x${gaWord.toString(16).toUpperCase().padStart(4, "0")}`,
      twoLevel: `${m}/${twoLevelSub}`,
      bcc,
      fullTelegram,
      telegramHex: toHex(fullTelegram),
      decodedNote,
      wireMs: ((fullTelegram.length * 13) / 9600) * 1000,
    };
  }, [
    knxArea,
    knxLine,
    knxDev,
    knxMain,
    knxMid,
    knxSub,
    knxDpt,
    knxBool,
    knxPct,
    knxTemp,
  ]);

  // ---------------- COMPUTED: DALI-2 ----------------
  const daliCalc = useMemo(() => {
    const lvl = Math.max(0, Math.min(254, Math.floor(daliLevel)));
    const pct =
      lvl === 0 ? 0 : Math.pow(10, (lvl - 1) / (253 / 3) - 1);

    const selectorBit = daliMode === "dapc" ? 0 : 1;
    let addrByte = 0xfe;
    if (daliTargetType === "short") {
      const sa = Math.max(0, Math.min(63, Math.floor(daliAddr || 0)));
      addrByte = ((sa & 0x3f) << 1) | selectorBit;
    } else if (daliTargetType === "group") {
      const ga = Math.max(0, Math.min(15, Math.floor(daliAddr || 0)));
      addrByte = 0x80 | ((ga & 0x0f) << 1) | selectorBit;
    } else {
      addrByte = 0xfe | selectorBit;
    }

    const dataByte =
      daliMode === "dapc"
        ? lvl
        : daliMode === "scene"
        ? 0x10 + Math.max(0, Math.min(15, Math.floor(daliScene || 0)))
        : 0x90;

    const mirek = Math.round(1_000_000 / Math.max(1500, Math.min(10000, daliKelvin)));
    const dt8Bytes = [0xa3, mirek & 0xff, 0xc3, (mirek >>> 8) & 0xff, 0xc1, 0x08];

    return {
      lvl,
      pct,
      addrByte,
      dataByte,
      frameHex: toHex([addrByte, dataByte]),
      binary16: `${addrByte.toString(2).padStart(8, "0")} ${dataByte
        .toString(2)
        .padStart(8, "0")}`,
      mirek,
      dt8Hex: toHex(dt8Bytes),
    };
  }, [daliLevel, daliTargetType, daliAddr, daliMode, daliScene, daliKelvin]);

  // ---------------- COMPUTED: LORA / LORAWAN ----------------
  const loraCalc = useMemo(() => {
    const plApp = Math.max(1, Math.min(222, Math.floor(loraPayload || 1)));
    const totalPl = plApp + (loraIncludeWanHdr ? 13 : 0);
    const bwHz = loraBw * 1000;
    const tSymMs = (Math.pow(2, loraSf) / bwHz) * 1000;
    const tPreambleMs = (8 + 4.25) * tSymMs;
    const de = loraBw === 125 && loraSf >= 11 ? 1 : 0;
    const num = 8 * totalPl - 4 * loraSf + 28 + 16; // CRC=1, Explicit Header=0
    const den = 4 * (loraSf - 2 * de);
    const payloadSymbNb =
      8 + Math.max(Math.ceil(num / den) * (loraCr + 4), 0);
    const toaMs = tPreambleMs + payloadSymbNb * tSymMs;

    const quietPauseSec = (toaMs * 99) / 1000;
    const maxPerHour1Pct = Math.max(1, Math.floor(36000 / toaMs));
    const maxPerDayFair30s = Math.max(1, Math.floor(30000 / toaMs));

    const snrFloorMap: Record<number, number> = {
      7: -7.5,
      8: -10.0,
      9: -12.5,
      10: -15.0,
      11: -17.5,
      12: -20.0,
    };
    const snrFloor = snrFloorMap[loraSf] ?? -7.5;
    const noiseFloor = -174 + 10 * Math.log10(bwHz) + 6; // NF = 6 dB
    const sensitivityDbm = noiseFloor + snrFloor;

    return {
      totalPl,
      tSymMs,
      payloadSymbNb,
      toaMs,
      quietPauseSec,
      maxPerHour1Pct,
      maxPerDayFair30s,
      snrFloor,
      sensitivityDbm,
    };
  }, [loraSf, loraBw, loraCr, loraPayload, loraIncludeWanHdr]);

  // ---------------- COMPUTED: BACNET ----------------
  const bacnetCalc = useMemo(() => {
    const inst = Math.max(0, Math.min(4194302, Math.floor(bacInstance || 0)));
    const objId32 = (((bacObjType & 0x3ff) << 22) | (inst & 0x3fffff)) >>> 0;
    const bytes32 = [
      (objId32 >>> 24) & 0xff,
      (objId32 >>> 16) & 0xff,
      (objId32 >>> 8) & 0xff,
      objId32 & 0xff,
    ];
    const apduTag0C = [0x0c, ...bytes32];
    const port = Math.max(47808, Math.min(47823, Math.floor(bacPortDec || 47808)));

    const active = Math.max(1, Math.min(127, Math.floor(bacActiveMasters || 2)));
    const maxM = Math.max(active, Math.min(127, Math.floor(bacMaxMaster || 127)));
    const emptyGapCount = Math.max(0, maxM - active);
    // T_usage_timeout (~20-50ms) per empty PFM probe every 50 tokens
    const tUsageMs = bacBaud >= 76800 ? 20 : 25;
    const tokenPassMs = ((8 * 10) / bacBaud) * 1000 + 1.2;
    const baseRingMs = active * tokenPassMs;
    const wastedPfmSweepMs = emptyGapCount * tUsageMs;

    return {
      inst,
      objId32,
      hex32: `0x${objId32.toString(16).toUpperCase().padStart(8, "0")}`,
      apduHex: toHex(apduTag0C),
      port,
      portHex: `0x${port.toString(16).toUpperCase()}`,
      emptyGapCount,
      baseRingMs,
      wastedPfmSweepMs,
    };
  }, [bacObjType, bacInstance, bacPortDec, bacBaud, bacActiveMasters, bacMaxMaster]);

  // ---------------- COMPUTED: INDUSTRIAL ----------------
  const indCalc = useMemo(() => {
    const n = Math.max(1, Math.min(120, Math.floor(indNodes || 1)));
    const b = Math.max(1, Math.min(64, Math.floor(indBytesPerNode || 4)));

    if (indProto === "ethercat") {
      const frames = Math.max(1, Math.ceil((n * b) / 1480));
      const wireUs = frames * ((84 + Math.max(46, n * b + 12)) * 8) * 0.01; // 100 Mbps = 0.01 µs/bit
      const flyDelayUs = n * 0.35; // ~350 ns ESC forwarding
      return {
        cycleLabel: `${(wireUs + flyDelayUs + 15).toFixed(1)} µs`,
        maxDist: `${100 * n} m tot (100 m / tratta)`,
        jitter: "< 1 µs (Distributed Clocks)",
        goldenRule:
          locale === "it"
            ? "Nessuno switch richiesto: 1 solo frame 0x88A4 attraversa tutti gli ASIC Slave al volo."
            : "Zero switches needed: 1 single 0x88A4 frame sweeps through all ESC Slave ASICs on the fly.",
        targetProtoId: "ethercat",
      };
    }
    if (indProto === "profinet") {
      const singleFrameUs = Math.max(84, 38 + b) * 8 * 0.01;
      const totalMs = Math.max(0.5, (n * singleFrameUs * 1.45) / 1000);
      return {
        cycleLabel: `${totalMs.toFixed(2)} ms (RT) · 0.25 ms (IRT)`,
        maxDist: "100 m rame / tratta (km in fibra)",
        jitter: "~10–50 µs (RT) · < 1 µs (IRT)",
        goldenRule:
          locale === "it"
            ? "Assegnare NameOfStation esatto via DCP/LLDP e usare switch con supporto 802.1Q Prio 6 (VLAN 0)."
            : "Assign exact NameOfStation via DCP/LLDP and use switches supporting 802.1Q Priority 6 (VLAN 0).",
        targetProtoId: "profinet",
      };
    }
    if (indProto === "ethernet-ip") {
      const rpiMs = Math.max(1.0, (n * (92 + b) * 8 * 0.01 * 2.2) / 1000);
      return {
        cycleLabel: `RPI ≥ ${rpiMs.toFixed(1)} ms consigliato`,
        maxDist: "100 m / tratta (Anello DLR < 3 ms)",
        jitter: "~50–250 µs (CIP Sync < 1 µs)",
        goldenRule:
          locale === "it"
            ? "Attivare SEMPRE IGMP Snooping + Querier sugli switch per evitare flood Multicast UDP 2222!"
            : "ALWAYS enable IGMP Snooping + Querier on switches to prevent UDP 2222 multicast floods!",
        targetProtoId: "ethernet-ip",
      };
    }
    if (indProto === "profibus") {
      const baudKbps = indSerialBaud;
      const bitsPerSlave = (22 + b * 2) * 11 + 33; // Req + Resp + T_SDR
      const cycleMs = (n * bitsPerSlave) / baudKbps;
      const dist =
        baudKbps >= 6000
          ? "100 m"
          : baudKbps >= 1500
          ? "200 m"
          : baudKbps >= 500
          ? "400 m"
          : "1.000–1.200 m";
      return {
        cycleLabel: `${cycleMs.toFixed(2)} ms @ ${(baudKbps / 1000).toFixed(2)} Mbps`,
        maxDist: `${dist} / segmento (max 32 nodi)`,
        jitter: "< 50 µs ciclico",
        goldenRule:
          locale === "it"
            ? "Mantenere sempre alimentati (5V) il primo e l'ultimo nodo con spina DB9 di terminazione attiva su ON."
            : "Keep first and last nodes powered (5V) so active DB9 termination resistors stay energized.",
        targetProtoId: "profibus-dp",
      };
    }
    if (indProto === "canopen") {
      const canKbps = Math.min(1000, indSerialBaud);
      const pdoFramesPerNode = Math.ceil(b / 8);
      const cycleMs = (n * pdoFramesPerNode * 115) / canKbps;
      const dist =
        canKbps >= 1000
          ? "25 m"
          : canKbps >= 500
          ? "100 m"
          : canKbps >= 250
          ? "250 m"
          : "500 m";
      return {
        cycleLabel: `${cycleMs.toFixed(2)} ms @ ${canKbps} kbps`,
        maxDist: dist,
        jitter: "Arbitraggio bit-wise (COB-ID basso = 0 attesa)",
        goldenRule:
          locale === "it"
            ? "A impianto spento devi misurare 60 Ω tra CAN_H e CAN_L (due terminazioni da 120 Ω agli estremi)."
            : "Powered off, measure 60 Ω across CAN_H and CAN_L (two 120 Ω terminators at cable ends).",
        targetProtoId: "canopen",
      };
    }
    return {
      cycleLabel: `${(0.4 + b * 0.12).toFixed(2)} ms per porta (COM3 230.4k)`,
      maxDist: "20.0 m max (Punto-Punto M12 3 fili)",
      jitter: "Dedicato per singola porta Master",
      goldenRule:
        locale === "it"
          ? "IO-Link NON è un bus multi-drop: max 20 m non schermato tra porta Master IP67 e singolo sensore."
          : "IO-Link is NOT multi-drop: max 20 m unshielded 3-wire M12 cable per Master port.",
      targetProtoId: "io-link",
    };
  }, [indProto, indNodes, indBytesPerNode, indSerialBaud, locale]);

  if (!isOpen) return null;

  const tabs: Array<{
    id: PlaygroundTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    protoId: string;
  }> = [
    { id: "modbus", label: "Modbus CRC-16", icon: Cpu, protoId: "modbus-rtu" },
    { id: "knx", label: "KNX & DPT", icon: Network, protoId: "knx-tp" },
    { id: "dali", label: "DALI-2 Curva", icon: Lightbulb, protoId: "dali-2" },
    { id: "lora", label: "LoRa Airtime", icon: Radio, protoId: "lorawan" },
    { id: "bacnet", label: "BACnet 32-bit", icon: Gauge, protoId: "bacnet-ip" },
    {
      id: "industrial",
      label: locale === "it" ? "Ciclo OT / Bus" : "OT Cycle / Bus",
      icon: Activity,
      protoId: indCalc.targetProtoId,
    },
  ];

  // Build SVG path for DALI logarithmic curve (viewBox 260 x 90)
  const daliCurvePoints = Array.from({ length: 52 }, (_, idx) => {
    const n = idx === 0 ? 0 : Math.min(254, idx * 5);
    const p = n === 0 ? 0 : Math.pow(10, (n - 1) / (253 / 3) - 1);
    const x = 10 + (n / 254) * 240;
    const y = 80 - (p / 100) * 70;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const daliDotX = 10 + (daliCalc.lvl / 254) * 240;
  const daliDotY = 80 - (daliCalc.pct / 100) * 70;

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
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/40 text-blue-500">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm sm:text-base font-bold text-[var(--bp-text)]">
                  {locale === "it"
                    ? "Laboratorio & Calcolatori Live di Protocollo"
                    : "Live Protocol Playground & Engineering Calculators"}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono-tech text-[9.5px] font-bold text-[var(--bp-emerald)]">
                  <Sparkles className="h-2.5 w-2.5" />
                  LIVE HEX
                </span>
              </div>
              <p className="text-[11px] text-[var(--bp-text-muted)]">
                {locale === "it"
                  ? "Genera frame esadecimali reali, CRC-16, indirizzi KNX/BACnet, curve DALI e Airtime LoRaWAN."
                  : "Generate byte-exact hex frames, CRC-16, KNX/BACnet IDs, DALI curves, and LoRaWAN Airtime."}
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

        {/* Calculator Tab Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--bp-border)] bg-[var(--bp-bg)]/60 px-4 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-tech text-[10.5px] font-bold shrink-0 transition-colors ${
                  active
                    ? "bg-[#2563eb] border-blue-500 text-white shadow-xs"
                    : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 max-h-[72vh] overflow-y-auto space-y-4">
          {/* ==================== TAB 1: MODBUS ==================== */}
          {activeTab === "modbus" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-blue-500">
                  {locale === "it"
                    ? "PARAMETRI RICHIESTA MODBUS"
                    : "MODBUS REQUEST PARAMETERS"}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Slave / Unit ID (1–247)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={247}
                      value={mbSlave}
                      onChange={(e) => setMbSlave(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--bp-text)]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Baudrate RS-485
                    </span>
                    <select
                      value={mbBaud}
                      onChange={(e) => setMbBaud(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs text-[var(--bp-text)]"
                    >
                      {[9600, 19200, 38400, 57600, 115200].map((b) => (
                        <option key={b} value={b}>
                          {b} bps
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    Function Code (FC)
                  </span>
                  <select
                    value={mbFc}
                    onChange={(e) => setMbFc(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--bp-text)]"
                  >
                    <option value={0x01}>0x01 — Read Coils (0xxxx)</option>
                    <option value={0x02}>0x02 — Read Discrete Inputs (1xxxx)</option>
                    <option value={0x03}>0x03 — Read Holding Registers (4xxxx)</option>
                    <option value={0x04}>0x04 — Read Input Registers (3xxxx)</option>
                    <option value={0x05}>0x05 — Write Single Coil (ON/OFF)</option>
                    <option value={0x06}>0x06 — Write Single Register</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      {locale === "it" ? "Offset 0-based" : "0-based Offset"}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={65535}
                      value={mbAddr}
                      onChange={(e) => setMbAddr(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--bp-text)]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      {mbFc <= 0x04
                        ? locale === "it"
                          ? "Quantità (1–125)"
                          : "Quantity (1–125)"
                        : mbFc === 0x05
                        ? "Coil (1=ON, 0=OFF)"
                        : locale === "it"
                        ? "Valore (0–65535)"
                        : "Value (0–65535)"}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={mbFc <= 0x04 ? 125 : 65535}
                      value={mbQtyOrVal}
                      onChange={(e) => setMbQtyOrVal(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--bp-text)]"
                    />
                  </label>
                </div>

                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-[var(--bp-text)]">
                  <span className="font-mono-tech font-bold text-amber-500">
                    {locale === "it" ? "Registro PLC 1-based:" : "1-based PLC Reg:"}{" "}
                    {modbusCalc.logicalRegister}
                  </span>
                  <div className="text-[10.5px] text-[var(--bp-text-muted)] mt-0.5">
                    {locale === "it"
                      ? `Sul filo viaggia l'offset ${mbAddr} (0x${Math.max(0, mbAddr)
                          .toString(16)
                          .toUpperCase()
                          .padStart(4, "0")}), NON ${modbusCalc.logicalRegister}!`
                      : `On the wire, offset ${mbAddr} is sent — NOT ${modbusCalc.logicalRegister}!`}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {/* RTU Output */}
                <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[var(--bp-emerald)]">
                      MODBUS RTU FRAME (RS-485 · CRC-16 0xA001 LSB-FIRST)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("rtu", modbusCalc.rtuHex)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--bp-text)] hover:border-blue-500"
                    >
                      {copiedKey === "rtu" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedKey === "rtu" ? "OK!" : "HEX"}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono-tech text-sm font-bold">
                    {modbusCalc.rtuBytes.map((b, idx) => {
                      const isAddr = idx === 0;
                      const isFc = idx === 1;
                      const isCrc = idx >= 6;
                      const cls = isAddr
                        ? "bg-blue-500/15 border-blue-500/40 text-blue-500"
                        : isFc
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-500"
                        : isCrc
                        ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-500"
                        : "bg-[var(--bp-surface)] border-[var(--bp-border-strong)] text-[var(--bp-text)]";
                      return (
                        <span
                          key={idx}
                          className={`rounded-md border px-2 py-1 ${cls}`}
                        >
                          {b.toString(16).toUpperCase().padStart(2, "0")}
                        </span>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 font-mono-tech text-[10.5px] text-[var(--bp-text-muted)]">
                    <span>
                      CRC-16:{" "}
                      <strong className="text-emerald-500">
                        {modbusCalc.crcLo.toString(16).toUpperCase().padStart(2, "0")}{" "}
                        {modbusCalc.crcHi.toString(16).toUpperCase().padStart(2, "0")}
                      </strong>{" "}
                      (Lo · Hi)
                    </span>
                    <span>
                      Silenzio t3.5:{" "}
                      <strong className="text-[var(--bp-text)]">
                        {modbusCalc.specT35Ms.toFixed(2)} ms
                      </strong>
                    </span>
                    <span>
                      Tempo filo:{" "}
                      <strong className="text-[var(--bp-text)]">
                        {modbusCalc.frameDurationMs.toFixed(2)} ms
                      </strong>
                    </span>
                  </div>
                </div>

                {/* TCP Output */}
                <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-[10px] font-bold uppercase text-blue-500">
                        MODBUS TCP (PORTA 502 · MBAP 7 BYTE + PDU — NO CRC!)
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={65535}
                        value={mbTxId}
                        onChange={(e) => setMbTxId(Number(e.target.value))}
                        title="Transaction ID"
                        className="w-16 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-1.5 py-0.5 font-mono-tech text-[10px]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("tcp", modbusCalc.tcpHex)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--bp-text)] hover:border-blue-500"
                    >
                      {copiedKey === "tcp" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedKey === "tcp" ? "OK!" : "HEX"}
                    </button>
                  </div>
                  <div className="mt-2 font-mono-tech text-xs font-semibold text-[var(--bp-text)] break-all">
                    {modbusCalc.tcpHex}
                  </div>
                  <div className="mt-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    [TxID 2B] [Proto 00 00] [Len 00 06] [UnitID 1B] + [PDU 5B] = 12 byte
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: KNX ==================== */}
          {activeTab === "knx" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="font-mono-tech text-[10px] font-bold uppercase text-emerald-500">
                  {locale === "it"
                    ? "INDIRIZZO FISICO & DI GRUPPO KNX"
                    : "KNX INDIVIDUAL & GROUP ADDRESS"}
                </div>

                <div>
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    {locale === "it"
                      ? "Indirizzo Fisico (Area 0–15 . Linea 0–15 . Nodo 0–255)"
                      : "Physical Address (Area 0–15 . Line 0–15 . Device 0–255)"}
                  </span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={knxArea}
                      onChange={(e) => setKnxArea(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={knxLine}
                      onChange={(e) => setKnxLine(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={knxDev}
                      onChange={(e) => setKnxDev(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </div>
                </div>

                <div>
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    {locale === "it"
                      ? "Indirizzo di Gruppo 3 Livelli (Main 0–31 / Mid 0–7 / Sub 0–255)"
                      : "3-Level Group Address (Main 0–31 / Mid 0–7 / Sub 0–255)"}
                  </span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={knxMain}
                      onChange={(e) => setKnxMain(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={7}
                      value={knxMid}
                      onChange={(e) => setKnxMid(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={knxSub}
                      onChange={(e) => setKnxSub(Number(e.target.value))}
                      className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Datapoint Type (DPT)
                    </span>
                    <select
                      value={knxDpt}
                      onChange={(e) =>
                        setKnxDpt(e.target.value as "1.001" | "5.001" | "9.001")
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      <option value="1.001">DPT 1.001 (1-bit Switch)</option>
                      <option value="5.001">DPT 5.001 (0–100% Byte)</option>
                      <option value="9.001">DPT 9.001 (Float16 °C)</option>
                    </select>
                  </label>

                  <div className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      {locale === "it" ? "Valore Payload" : "Payload Value"}
                    </span>
                    {knxDpt === "1.001" ? (
                      <button
                        type="button"
                        onClick={() => setKnxBool((b) => !b)}
                        className={`mt-1 w-full rounded-lg border px-3 py-1.5 font-mono-tech text-xs font-bold ${
                          knxBool
                            ? "bg-emerald-500/15 border-emerald-500 text-emerald-500"
                            : "bg-[var(--bp-surface)] border-[var(--bp-border-strong)] text-[var(--bp-text-muted)]"
                        }`}
                      >
                        {knxBool ? "1 — ON" : "0 — OFF"}
                      </button>
                    ) : knxDpt === "5.001" ? (
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={knxPct}
                        onChange={(e) => setKnxPct(Number(e.target.value))}
                        className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                      />
                    ) : (
                      <input
                        type="number"
                        step={0.5}
                        min={-30}
                        max={80}
                        value={knxTemp}
                        onChange={(e) => setKnxTemp(Number(e.target.value))}
                        className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3">
                    <div className="font-mono-tech text-[9.5px] uppercase text-[var(--bp-text-muted)]">
                      {knxArea}.{knxLine}.{knxDev} → 16-BIT HEX
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-bold text-blue-500">
                      {knxCalc.physHex}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      4b Area · 4b Line · 8b Dev
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3">
                    <div className="font-mono-tech text-[9.5px] uppercase text-[var(--bp-text-muted)]">
                      GA {knxMain}/{knxMid}/{knxSub} → 16-BIT HEX
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-bold text-emerald-500">
                      {knxCalc.gaHex}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      2-Lvl: {knxCalc.twoLevel} · Free: {knxCalc.gaWord}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-emerald-500">
                      TELEGRAMMA KNX TP1 COMPLETO (+ BCC PARITY)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("knx", knxCalc.telegramHex)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px]"
                    >
                      {copiedKey === "knx" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedKey === "knx" ? "OK!" : "HEX"}
                    </button>
                  </div>
                  <div className="mt-2 font-mono-tech text-sm font-bold text-[var(--bp-text)] tracking-wide">
                    {knxCalc.telegramHex}
                  </div>
                  <div className="mt-2 text-xs text-[var(--bp-text-muted)]">
                    {knxCalc.decodedNote} · BCC:{" "}
                    <strong className="font-mono-tech text-amber-500">
                      0x{knxCalc.bcc.toString(16).toUpperCase().padStart(2, "0")}
                    </strong>{" "}
                    · Durata @ 9600 bps:{" "}
                    <strong className="font-mono-tech text-[var(--bp-text)]">
                      ~{knxCalc.wireMs.toFixed(1)} ms
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: DALI-2 ==================== */}
          {activeTab === "dali" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] font-bold uppercase text-amber-500">
                    IEC 62386 LOGARITHMIC DIMMING (0–254)
                  </span>
                  <span className="font-mono-tech text-xs font-bold text-[var(--bp-text)]">
                    {daliCalc.lvl} / 254 →{" "}
                    <span className="text-amber-500">
                      {daliCalc.pct < 1 && daliCalc.pct > 0
                        ? daliCalc.pct.toFixed(2)
                        : daliCalc.pct.toFixed(1)}
                      %
                    </span>
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={254}
                  value={daliLevel}
                  onChange={(e) => {
                    setDaliMode("dapc");
                    setDaliLevel(Number(e.target.value));
                  }}
                  className="w-full accent-amber-500"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { l: "0 (OFF)", v: 0 },
                    { l: "85 (~1%)", v: 85 },
                    { l: "170 (~10%)", v: 170 },
                    { l: "206 (~27%)", v: 206 },
                    { l: "229 (~50%)", v: 229 },
                    { l: "254 (100%)", v: 254 },
                  ].map((p) => (
                    <button
                      key={p.v}
                      type="button"
                      onClick={() => {
                        setDaliMode("dapc");
                        setDaliLevel(p.v);
                      }}
                      className="rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px] hover:border-amber-500"
                    >
                      {p.l}
                    </button>
                  ))}
                </div>

                {/* SVG Curve */}
                <div className="rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)] p-2">
                  <svg viewBox="0 0 260 92" className="w-full h-24">
                    <line
                      x1="10"
                      y1="80"
                      x2="250"
                      y2="80"
                      stroke="currentColor"
                      strokeOpacity="0.2"
                    />
                    <line
                      x1="10"
                      y1="10"
                      x2="10"
                      y2="80"
                      stroke="currentColor"
                      strokeOpacity="0.2"
                    />
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      points={daliCurvePoints}
                    />
                    <circle
                      cx={daliDotX}
                      cy={daliDotY}
                      r="4.5"
                      fill="#f59e0b"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x="14"
                      y="20"
                      fontSize="8"
                      fill="currentColor"
                      opacity="0.65"
                    >
                      100% Luce fisica (X = 10^((n-1)/(253/3) - 1))
                    </text>
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Target
                    </span>
                    <select
                      value={daliTargetType}
                      onChange={(e) =>
                        setDaliTargetType(
                          e.target.value as "short" | "group" | "broadcast",
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      <option value="short">Short (0–63)</option>
                      <option value="group">Group (0–15)</option>
                      <option value="broadcast">Broadcast</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Addr
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={daliTargetType === "group" ? 15 : 63}
                      disabled={daliTargetType === "broadcast"}
                      value={daliAddr}
                      onChange={(e) => setDaliAddr(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs disabled:opacity-50"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      {locale === "it" ? "Comando" : "Command"}
                    </span>
                    <select
                      value={daliMode}
                      onChange={(e) =>
                        setDaliMode(
                          e.target.value as "dapc" | "scene" | "status",
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      <option value="dapc">DAPC (S=0)</option>
                      <option value="scene">GO TO SCENE</option>
                      <option value="status">QUERY STATUS</option>
                    </select>
                  </label>
                </div>

                {daliMode === "scene" && (
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Scene ID (0–15)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={daliScene}
                      onChange={(e) => setDaliScene(Number(e.target.value))}
                      className="mt-1 w-28 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1 font-mono-tech text-xs"
                    />
                  </label>
                )}

                <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-amber-500">
                      16-BIT FORWARD FRAME (MANCHESTER 1200 BPS)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("dali", daliCalc.frameHex)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px]"
                    >
                      {copiedKey === "dali" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      HEX
                    </button>
                  </div>
                  <div className="mt-2 font-mono-tech text-lg font-bold text-[var(--bp-text)]">
                    0x{daliCalc.frameHex.replace(" ", " 0x")}{" "}
                    <span className="text-xs font-normal text-[var(--bp-text-muted)]">
                      ({daliCalc.binary16})
                    </span>
                  </div>
                  <div className="mt-1 font-mono-tech text-[10.5px] text-[var(--bp-text-muted)]">
                    19 bit Manchester = 15.83 ms + 9.17 ms settling (~40 cmd/s max)
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3">
                  <div className="flex items-center justify-between font-mono-tech text-[10px]">
                    <span className="text-cyan-500 font-bold">
                      DT8 TUNABLE WHITE: {daliKelvin} K = {daliCalc.mirek} Mirek
                    </span>
                    <span className="text-[var(--bp-text-muted)]">
                      {daliCalc.dt8Hex}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2700}
                    max={6500}
                    step={100}
                    value={daliKelvin}
                    onChange={(e) => setDaliKelvin(Number(e.target.value))}
                    className="mt-1.5 w-full accent-cyan-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: LORA / LORAWAN ==================== */}
          {activeTab === "lora" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="font-mono-tech text-[10px] font-bold uppercase text-purple-500">
                  PARAMETRI RADIO LORA CSS (EU868)
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Spreading Factor
                    </span>
                    <select
                      value={loraSf}
                      onChange={(e) => setLoraSf(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      {[7, 8, 9, 10, 11, 12].map((sf) => (
                        <option key={sf} value={sf}>
                          SF{sf} {sf === 7 ? "(Veloce)" : sf === 12 ? "(Max Km)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Bandwidth
                    </span>
                    <select
                      value={loraBw}
                      onChange={(e) =>
                        setLoraBw(Number(e.target.value) as 125 | 250 | 500)
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      <option value={125}>125 kHz (Std EU868)</option>
                      <option value={250}>250 kHz</option>
                      <option value={500}>500 kHz</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Payload App (1–222 B)
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={222}
                      value={loraPayload}
                      onChange={(e) => setLoraPayload(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Coding Rate (FEC)
                    </span>
                    <select
                      value={loraCr}
                      onChange={(e) =>
                        setLoraCr(Number(e.target.value) as 1 | 2 | 3 | 4)
                      }
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    >
                      <option value={1}>4/5 (LoRaWAN Std)</option>
                      <option value={2}>4/6</option>
                      <option value={3}>4/7</option>
                      <option value={4}>4/8 (Max FEC)</option>
                    </select>
                  </label>
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--bp-text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={loraIncludeWanHdr}
                    onChange={(e) => setLoraIncludeWanHdr(e.target.checked)}
                    className="accent-purple-500"
                  />
                  <span>
                    {locale === "it"
                      ? "+13 byte Header LoRaWAN (MHDR + DevAddr + FCnt + FPort + MIC)"
                      : "+13-byte LoRaWAN Header (MHDR + DevAddr + FCnt + FPort + MIC)"}
                  </span>
                </label>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-purple-500/40 bg-purple-500/10 p-3.5">
                  <div className="font-mono-tech text-[10px] uppercase text-purple-400">
                    TIME ON AIR (ARIA)
                  </div>
                  <div className="mt-1 font-mono-tech text-xl font-bold text-[var(--bp-text)]">
                    {loraCalc.toaMs.toFixed(1)} ms
                  </div>
                  <div className="mt-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    {loraCalc.totalPl} B PHY · {loraCalc.payloadSymbNb} simboli
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5">
                  <div className="font-mono-tech text-[10px] uppercase text-amber-500">
                    PAUSA OBBLIGATORIA 1% (ETSI)
                  </div>
                  <div className="mt-1 font-mono-tech text-xl font-bold text-[var(--bp-text)]">
                    {loraCalc.quietPauseSec.toFixed(1)} s
                  </div>
                  <div className="mt-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    Max {loraCalc.maxPerHour1Pct} msg/ora (sub-band 1%)
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/70 p-3.5">
                  <div className="font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)]">
                    SENSIBILITÀ RX & SNR LIMITE
                  </div>
                  <div className="mt-1 font-mono-tech text-base font-bold text-emerald-500">
                    {loraCalc.sensitivityDbm.toFixed(1)} dBm · SNR{" "}
                    {loraCalc.snrFloor} dB
                  </div>
                  <div className="mt-1 text-[10.5px] text-[var(--bp-text-muted)]">
                    {locale === "it"
                      ? "Decodifica sotto il rumore termico grazie al chirp CSS!"
                      : "Demodulates below the thermal noise floor via CSS chirps!"}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/70 p-3.5">
                  <div className="font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)]">
                    FAIR USE 30 s/GIORNO (TTN)
                  </div>
                  <div className="mt-1 font-mono-tech text-base font-bold text-blue-500">
                    ~{loraCalc.maxPerDayFair30s} msg / giorno
                  </div>
                  <div className="mt-1 text-[10.5px] text-[var(--bp-text-muted)]">
                    {loraSf >= 11 && loraPayload > 51
                      ? locale === "it"
                        ? "⚠ Oltre 51 byte vietato a DR0/SF12 in EU868!"
                        : "⚠ >51 bytes exceeds EU868 DR0/SF12 max payload!"
                      : locale === "it"
                      ? "Payload entro i limiti regionali EU868."
                      : "Payload within EU868 regional limits."}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: BACNET ==================== */}
          {activeTab === "bacnet" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="font-mono-tech text-[10px] font-bold uppercase text-blue-500">
                  BACNET OBJECT IDENTIFIER (32-BIT) & MS/TP
                </div>
                <label className="block">
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    Object Type (10 bit: 0–1023)
                  </span>
                  <select
                    value={bacObjType}
                    onChange={(e) => setBacObjType(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                  >
                    <option value={0}>0 — Analog Input (AI)</option>
                    <option value={1}>1 — Analog Output (AO)</option>
                    <option value={2}>2 — Analog Value (AV)</option>
                    <option value={3}>3 — Binary Input (BI)</option>
                    <option value={4}>4 — Binary Output (BO)</option>
                    <option value={5}>5 — Binary Value (BV)</option>
                    <option value={8}>8 — Device Object</option>
                    <option value={17}>17 — Schedule</option>
                    <option value={19}>19 — Multi-State Value (MSV)</option>
                    <option value={20}>20 — Trend Log</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Instance (0–4194302)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={4194302}
                      value={bacInstance}
                      onChange={(e) => setBacInstance(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      UDP Port (47808–823)
                    </span>
                    <input
                      type="number"
                      min={47808}
                      max={47823}
                      value={bacPortDec}
                      onChange={(e) => setBacPortDec(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      MS/TP Baud
                    </span>
                    <select
                      value={bacBaud}
                      onChange={(e) => setBacBaud(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-1.5 py-1.5 font-mono-tech text-xs"
                    >
                      <option value={9600}>9.6k</option>
                      <option value={19200}>19.2k</option>
                      <option value={38400}>38.4k</option>
                      <option value={76800}>76.8k</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Nodi Attivi
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={127}
                      value={bacActiveMasters}
                      onChange={(e) => setBacActiveMasters(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Max_Master
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={127}
                      value={bacMaxMaster}
                      onChange={(e) => setBacMaxMaster(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-blue-500">
                      32-BIT OBJECT ID (10-BIT TYPE | 22-BIT INSTANCE)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("bac", bacnetCalc.apduHex)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono-tech text-[10px]"
                    >
                      {copiedKey === "bac" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      APDU HEX
                    </button>
                  </div>
                  <div className="mt-2 font-mono-tech text-base font-bold text-[var(--bp-text)]">
                    {bacnetCalc.hex32} ·{" "}
                    <span className="text-blue-500">APDU: {bacnetCalc.apduHex}</span>
                  </div>
                  <div className="mt-1 font-mono-tech text-[10.5px] text-[var(--bp-text-muted)]">
                    Porta BACnet/IP: {bacnetCalc.port} ={" "}
                    <strong className="text-emerald-500">{bacnetCalc.portHex}</strong>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4">
                  <div className="font-mono-tech text-[10px] font-bold uppercase text-amber-500">
                    OTTIMIZZAZIONE ANELLO MS/TP (MAX_MASTER = {bacMaxMaster})
                  </div>
                  <div className="mt-1.5 text-xs text-[var(--bp-text)]">
                    {locale === "it" ? (
                      <>
                        Giro Token base ({bacActiveMasters} nodi):{" "}
                        <strong className="font-mono-tech">
                          ~{bacnetCalc.baseRingMs.toFixed(1)} ms
                        </strong>
                        . Indirizzi vuoti scansionati via PFM:{" "}
                        <strong className="font-mono-tech text-amber-500">
                          {bacnetCalc.emptyGapCount} slot (~
                          {bacnetCalc.wastedPfmSweepMs} ms persi in timeout!)
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        Base Token rotation ({bacActiveMasters} nodes):{" "}
                        <strong className="font-mono-tech">
                          ~{bacnetCalc.baseRingMs.toFixed(1)} ms
                        </strong>
                        . Empty MAC gaps probed via PFM:{" "}
                        <strong className="font-mono-tech text-amber-500">
                          {bacnetCalc.emptyGapCount} slots (~
                          {bacnetCalc.wastedPfmSweepMs} ms lost in timeouts!)
                        </strong>
                        .
                      </>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--bp-text-muted)]">
                    {locale === "it"
                      ? `Consiglio BacsHelp: numera i MAC consecutivi (0..${bacActiveMasters}) e imposta Max_Master = ${bacActiveMasters} su tutti i DDC.`
                      : `BacsHelp Tip: number MACs consecutively (0..${bacActiveMasters}) and set Max_Master = ${bacActiveMasters} on every controller.`}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 6: INDUSTRIAL ==================== */}
          {activeTab === "industrial" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-4">
                <div className="font-mono-tech text-[10px] font-bold uppercase text-cyan-500">
                  STIMA CICLO & TRATTA INDUSTRIAL OT
                </div>

                <label className="block">
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    Fieldbus / Industrial Ethernet
                  </span>
                  <select
                    value={indProto}
                    onChange={(e) =>
                      setIndProto(
                        e.target.value as
                          | "ethercat"
                          | "profinet"
                          | "ethernet-ip"
                          | "profibus"
                          | "canopen"
                          | "iolink",
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                  >
                    <option value="ethercat">EtherCAT (100M On-the-Fly)</option>
                    <option value="profinet">PROFINET RT / IRT (0x8892)</option>
                    <option value="ethernet-ip">EtherNet/IP (CIP UDP 2222)</option>
                    <option value="profibus">PROFIBUS DP (RS-485)</option>
                    <option value="canopen">CANopen (CAN 2.0A)</option>
                    <option value="iolink">IO-Link (COM3 230.4 kbps)</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      {locale === "it" ? "Nodi / Assi" : "Nodes / Axes"}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      disabled={indProto === "iolink"}
                      value={indProto === "iolink" ? 1 : indNodes}
                      onChange={(e) => setIndNodes(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs disabled:opacity-50"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Byte I/O / Nodo
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={64}
                      value={indBytesPerNode}
                      onChange={(e) => setIndBytesPerNode(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    />
                  </label>
                </div>

                {(indProto === "profibus" || indProto === "canopen") && (
                  <label className="block">
                    <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Baudrate Bus
                    </span>
                    <select
                      value={indSerialBaud}
                      onChange={(e) => setIndSerialBaud(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1.5 font-mono-tech text-xs"
                    >
                      {indProto === "profibus" ? (
                        <>
                          <option value={187.5}>187.5 kbps (1000 m)</option>
                          <option value={500}>500 kbps (400 m)</option>
                          <option value={1500}>1.5 Mbps (200 m)</option>
                          <option value={12000}>12 Mbps (100 m)</option>
                        </>
                      ) : (
                        <>
                          <option value={125}>125 kbps (500 m)</option>
                          <option value={250}>250 kbps (250 m)</option>
                          <option value={500}>500 kbps (100 m)</option>
                          <option value={1000}>1 Mbps (25 m)</option>
                        </>
                      )}
                    </select>
                  </label>
                )}
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-3.5">
                    <div className="font-mono-tech text-[10px] uppercase text-cyan-500">
                      {locale === "it"
                        ? "TEMPO DI CICLO MINIMO STIMATO"
                        : "ESTIMATED MIN CYCLE TIME"}
                    </div>
                    <div className="mt-1 font-mono-tech text-lg font-bold text-[var(--bp-text)]">
                      {indCalc.cycleLabel}
                    </div>
                    <div className="mt-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                      Jitter: {indCalc.jitter}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/70 p-3.5">
                    <div className="font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)]">
                      {locale === "it"
                        ? "DISTANZA MAX SENZA REPEATER"
                        : "MAX CABLE DISTANCE"}
                    </div>
                    <div className="mt-1 font-mono-tech text-base font-bold text-emerald-500">
                      {indCalc.maxDist}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-[var(--bp-text)]">
                  <div className="font-mono-tech text-[10px] font-bold uppercase text-emerald-500 mb-1">
                    {locale === "it"
                      ? "REGOLA D'ORO DI COLLAUDO IN CAMPO"
                      : "GOLDEN FIELD COMMISSIONING RULE"}
                  </div>
                  {indCalc.goldenRule}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/50 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <BacsHelpLogo size="sm" showSubtitle={false} />
            <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
              {locale === "it"
                ? "Calcolatori tecnici a cura di Giuliano Molon · BacsHelp"
                : "Engineering calculators by Giuliano Molon · BacsHelp"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onSelectProtocol && (
              <button
                type="button"
                onClick={() => {
                  const target =
                    tabs.find((x) => x.id === activeTab)?.protoId ?? "modbus-rtu";
                  onSelectProtocol(target);
                  onClose();
                }}
                className="rounded-lg border border-blue-500/40 bg-blue-600/15 px-3 py-1.5 font-mono-tech text-[10.5px] font-bold text-blue-500 hover:bg-[#2563eb] hover:text-white transition-colors"
              >
                {locale === "it"
                  ? "Vai alla Simulazione Protocollo →"
                  : "Open Protocol Simulation →"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[var(--bp-surface)] border border-[var(--bp-border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--bp-text)] hover:border-blue-500"
            >
              {locale === "it" ? "Chiudi" : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
