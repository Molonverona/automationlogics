"use client";

import React, { useRef, useState } from "react";
import { Maximize, ZoomIn, ZoomOut } from "lucide-react";
import type {
  CampusLink,
  CampusNode,
  IntegrationStage,
} from "@/types/building";
import type { Locale } from "@/types/protocol";
import { t, UI_TEXT } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";
import { useReducedMotion } from "@/hooks/useMediaQuery";

interface BuildingCrossSectionProps {
  nodes: CampusNode[];
  links: CampusLink[];
  stage: IntegrationStage;
  selectedNodeId: string | null;
  locale: Locale;
  onSelectNode: (nodeId: string) => void;
  onSelectChain: (chainId: string) => void;
}

const clampZoom = (k: number) => Math.min(2.3, Math.max(0.65, k));

function linkCurve(
  from: { x: number; y: number },
  to: { x: number; y: number },
  medium: CampusLink["medium"],
): string {
  if (medium === "wireless") {
    const mx = (from.x + to.x) / 2;
    const my = Math.min(from.y, to.y) - 34;
    return `M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`;
  }
  if (Math.abs(from.y - to.y) < 18) {
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }
  const midY = (from.y + to.y) / 2;
  return `M ${from.x} ${from.y} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${to.y}`;
}

function roleBadgeText(role: CampusNode["role"], locale: Locale): string {
  switch (role) {
    case "field":
      return locale === "it" ? "CAMPO" : "FIELD";
    case "controller":
      return "DDC / PLC";
    case "gateway":
      return "GATEWAY";
    case "backbone":
      return "CORE L3";
    case "supervisor":
      return "BMS / SCADA";
    case "cloud":
      return "CLOUD AI";
  }
}

export default function BuildingCrossSection({
  nodes,
  links,
  stage,
  selectedNodeId,
  locale,
  onSelectNode,
  onSelectChain,
}: BuildingCrossSectionProps) {
  const reducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const currentStage = stage.stage;

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setView((prev) => {
      const nextK = clampZoom(prev.k * factor);
      const svg = svgRef.current;
      if (!svg) return { ...prev, k: nextK };
      const rect = svg.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 1000;
      const cy = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 560;
      const ratio = nextK / prev.k;
      return {
        k: nextK,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: view.x,
      origY: view.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!dragRef.current.active) return;
    const rect = svgRef.current?.getBoundingClientRect();
    const sx = rect && rect.width > 0 ? 1000 / rect.width : 1;
    const sy = rect && rect.height > 0 ? 560 / rect.height : 1;
    setView((prev) => ({
      ...prev,
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX) * sx,
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY) * sy,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGRectElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const zoomCenter = (factor: number) => {
    setView((prev) => {
      const nextK = clampZoom(prev.k * factor);
      const ratio = nextK / prev.k;
      return {
        k: nextK,
        x: 500 - (500 - prev.x) * ratio,
        y: 280 - (280 - prev.y) * ratio,
      };
    });
  };

  const resetZoom = () => setView({ x: 0, y: 0, k: 1 });

  const rooms = [
    {
      id: "roof-zone",
      unlocked: currentStage >= 5,
      x: 45,
      y: 24,
      w: 505,
      h: 108,
      label:
        locale === "it"
          ? "COPERTURA FOTOVOLTAICA & ANTENNA LPWAN (868 MHz)"
          : "SOLAR PV ROOFTOP & LPWAN MAST (868 MHz)",
      stroke: "#a855f7",
    },
    {
      id: "cloud-zone",
      unlocked: currentStage >= 7,
      x: 690,
      y: 24,
      w: 270,
      h: 108,
      label:
        locale === "it"
          ? "CLOUD ANALYTICS BACSHELP (TLS :8883)"
          : "BACSHELP CLOUD ANALYTICS (TLS :8883)",
      stroke: "#a855f7",
    },
    {
      id: "ctrl-room",
      unlocked: currentStage >= 7,
      x: 45,
      y: 144,
      w: 470,
      h: 118,
      label:
        locale === "it"
          ? "PIANO 2 · CONTROL ROOM BMS / SCADA UNIFICATO"
          : "FLOOR 2 · UNIFIED BMS / SCADA CONTROL ROOM",
      stroke: "#10b981",
    },
    {
      id: "core-room",
      unlocked: currentStage >= 6,
      x: 525,
      y: 144,
      w: 435,
      h: 118,
      label:
        locale === "it"
          ? "PIANO 2 · CORE SWITCH L3 (VLAN BMS + VLAN OT)"
          : "FLOOR 2 · L3 CORE SWITCH (BMS + OT VLANs)",
      stroke: "#3b82f6",
    },
    {
      id: "office-room",
      unlocked: currentStage >= 1,
      x: 45,
      y: 274,
      w: 470,
      h: 124,
      label:
        locale === "it"
          ? "PIANO 1 · UFFICI & SALE RIUNIONI (DALI-2 + KNX)"
          : "FLOOR 1 · OFFICES & MEETING ROOMS (DALI-2 + KNX)",
      stroke: "#10b981",
    },
    {
      id: "meter-room",
      unlocked: currentStage >= 2,
      x: 525,
      y: 274,
      w: 435,
      h: 124,
      label:
        locale === "it"
          ? "PIANO 1 · CAVEDI CONTATORI & QUADRI (M-BUS + MODBUS)"
          : "FLOOR 1 · METERING RISERS & POWER (M-BUS + MODBUS)",
      stroke: "#06b6d4",
    },
    {
      id: "hvac-room",
      unlocked: currentStage >= 3,
      x: 45,
      y: 410,
      w: 375,
      h: 132,
      label:
        locale === "it"
          ? "PIANO TERRA · CENTRALE HVAC / UTA (BACNET MS/TP → IP)"
          : "GROUND FLOOR · HVAC PLANT / AHU (BACNET MS/TP → IP)",
      stroke: "#3b82f6",
    },
    {
      id: "factory-room",
      unlocked: currentStage >= 4,
      x: 430,
      y: 410,
      w: 530,
      h: 132,
      label:
        locale === "it"
          ? "PIANO TERRA · REPARTO PRODUTTIVO OT (ECAT · PROFINET · IO-LINK → OPC UA)"
          : "GROUND FLOOR · SMART FACTORY OT (ECAT · PROFINET · IO-LINK → OPC UA)",
      stroke: "#06b6d4",
    },
  ];

  return (
    <div className="relative h-full w-full select-none overflow-hidden blueprint-grid">
      {/* Zoom Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/92 p-1 shadow-sm">
        <button
          type="button"
          onClick={() => zoomCenter(1.18)}
          title={t(UI_TEXT.zoomIn, locale)}
          aria-label={t(UI_TEXT.zoomIn, locale)}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--bp-text-muted)] hover:bg-[var(--bp-surface-alt)] hover:text-[var(--bp-text)]"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => zoomCenter(0.84)}
          title={t(UI_TEXT.zoomOut, locale)}
          aria-label={t(UI_TEXT.zoomOut, locale)}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--bp-text-muted)] hover:bg-[var(--bp-surface-alt)] hover:text-[var(--bp-text)]"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={resetZoom}
          title={t(UI_TEXT.zoomFit, locale)}
          aria-label={t(UI_TEXT.zoomFit, locale)}
          className="inline-flex h-6 items-center gap-1 rounded px-1.5 font-mono-tech text-[9.5px] text-[var(--bp-text-muted)] hover:bg-[var(--bp-surface-alt)] hover:text-[var(--bp-text)]"
        >
          <Maximize className="h-3 w-3" />
          <span className="hidden sm:inline">{Math.round(view.k * 100)}%</span>
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 1000 560"
        onWheel={handleWheel}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="campus-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect
          x="0"
          y="0"
          width="1000"
          height="560"
          fill="transparent"
          className="cursor-grab-pan"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={resetZoom}
        />

        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {/* Outer Building Architectural Silhouette (Floors 0-2) */}
          <rect
            x="36"
            y="136"
            width="932"
            height="414"
            rx="10"
            fill="none"
            stroke="var(--bp-border-strong)"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity="0.7"
          />

          {/* Decorative Rooftop Solar PV Slanted Panels */}
          {[70, 122, 174, 226].map((px) => (
            <polygon
              key={px}
              points={`${px},132 ${px + 34},118 ${px + 44},118 ${px + 10},132`}
              fill={currentStage >= 5 ? "rgba(59,130,246,0.28)" : "transparent"}
              stroke={currentStage >= 5 ? "#60a5fa" : "var(--bp-border-strong)"}
              strokeWidth="1.1"
              opacity={currentStage >= 5 ? 0.9 : 0.3}
            />
          ))}

          {/* Architectural Rooms / Zones */}
          {rooms.map((r) => (
            <g key={r.id} opacity={r.unlocked ? 1 : 0.28}>
              <rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                rx="8"
                fill={r.unlocked ? "var(--bp-surface)" : "transparent"}
                fillOpacity={r.unlocked ? 0.48 : 0}
                stroke={r.unlocked ? r.stroke : "var(--bp-border-strong)"}
                strokeOpacity={r.unlocked ? 0.55 : 0.6}
                strokeWidth={r.unlocked ? "1.3" : "1"}
                strokeDasharray={r.unlocked ? undefined : "4 4"}
              />
              <text
                x={r.x + 10}
                y={r.y + 15}
                className="font-mono-tech fill-[var(--bp-text-muted)] text-[8.8px] font-bold tracking-wider"
              >
                {r.label}
              </text>
            </g>
          ))}

          {/* Multi-Protocol Bus & IP Backbone Links */}
          {links.map((link, idx) => {
            const fromNode = nodeMap.get(link.from);
            const toNode = nodeMap.get(link.to);
            if (!fromNode || !toNode) return null;

            const unlocked = link.unlockedAtStage <= currentStage;
            const highlighted =
              stage.highlightLinkIds.includes(link.id) || currentStage === 7;
            const colorHex = SEMANTIC_COLOR_STYLES[link.color].hex;
            const d = linkCurve(
              fromNode.buildingPos,
              toNode.buildingPos,
              link.medium,
            );
            const isHorizontal =
              Math.abs(fromNode.buildingPos.y - toNode.buildingPos.y) < 18;
            const isLongRiser =
              Math.abs(fromNode.buildingPos.y - toNode.buildingPos.y) > 190;
            const mx = isLongRiser
              ? fromNode.buildingPos.x * 0.62 + toNode.buildingPos.x * 0.38
              : (fromNode.buildingPos.x + toNode.buildingPos.x) / 2;
            const my =
              link.medium === "wireless"
                ? Math.min(fromNode.buildingPos.y, toNode.buildingPos.y) - 22
                : isHorizontal
                ? fromNode.buildingPos.y - 38
                : isLongRiser
                ? 404
                : Math.min(fromNode.buildingPos.y, toNode.buildingPos.y) < 150
                ? 138
                : 268;

            return (
              <g key={link.id} opacity={unlocked ? 1 : 0.16}>
                <path
                  d={d}
                  fill="none"
                  stroke={unlocked ? colorHex : "var(--bp-wire)"}
                  strokeWidth={highlighted && unlocked ? 2.6 : 1.8}
                  strokeDasharray={
                    link.medium === "wireless"
                      ? "6 5"
                      : link.medium === "bus"
                      ? "3 2"
                      : undefined
                  }
                  className={unlocked && highlighted ? "animate-dash-flow" : ""}
                  filter={
                    unlocked && stage.highlightLinkIds.includes(link.id) && currentStage < 7
                      ? "url(#campus-glow)"
                      : undefined
                  }
                />

                {/* Protocol Tag on Wire */}
                {unlocked && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-54"
                      y="-8.5"
                      width="108"
                      height="17"
                      rx="4"
                      className="fill-[var(--bp-surface)]"
                      stroke={colorHex}
                      strokeOpacity="0.65"
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      style={{ fill: colorHex }}
                      className="font-mono-tech text-[8.2px] font-bold"
                    >
                      {link.protocolLabel}
                    </text>
                  </g>
                )}

                {/* Animated Live Data Pulse on Unlocked Links */}
                {unlocked && !reducedMotion && (
                  <circle
                    r={currentStage === 7 ? "4" : "4.8"}
                    fill={colorHex}
                    filter="url(#campus-glow)"
                  >
                    <animateMotion
                      dur={`${1.9 + (idx % 5) * 0.35}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Hardware / Controller / Supervisor Nodes */}
          {nodes.map((node) => {
            const unlocked = node.unlockedAtStage <= currentStage;
            const isSelected = selectedNodeId === node.id;
            const isStageFocus =
              stage.highlightNodeIds.includes(node.id) && currentStage < 7;
            const accentHex = SEMANTIC_COLOR_STYLES[node.accent].hex;
            const { x, y } = node.buildingPos;

            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                opacity={unlocked ? 1 : 0.24}
                onClick={() => {
                  onSelectNode(node.id);
                  if (node.translationChainId) {
                    onSelectChain(node.translationChainId);
                  }
                }}
                className="cursor-pointer group"
              >
                {(isSelected || isStageFocus) && unlocked && (
                  <rect
                    x="-78"
                    y="-31"
                    width="156"
                    height="62"
                    rx="10"
                    fill="none"
                    stroke={isSelected ? "#f59e0b" : accentHex}
                    strokeWidth="2"
                    strokeDasharray={isSelected ? undefined : "5 3"}
                  />
                )}

                <rect
                  x="-73"
                  y="-26"
                  width="146"
                  height="52"
                  rx="8"
                  className="fill-[var(--bp-surface)]"
                  stroke={
                    isSelected
                      ? "#f59e0b"
                      : unlocked
                      ? accentHex
                      : "var(--bp-border-strong)"
                  }
                  strokeWidth={unlocked ? "1.5" : "1"}
                />

                {/* Top Role Pill + Points Counter */}
                <rect
                  x="-67"
                  y="-21"
                  width="56"
                  height="13"
                  rx="3"
                  fill={unlocked ? accentHex : "var(--bp-border)"}
                />
                <text
                  x="-39"
                  y="-12"
                  textAnchor="middle"
                  className="font-mono-tech fill-white text-[7.5px] font-bold"
                >
                  {roleBadgeText(node.role, locale)}
                </text>

                <text
                  x="66"
                  y="-12"
                  textAnchor="end"
                  className="font-mono-tech fill-[var(--bp-text-muted)] text-[8px]"
                >
                  {unlocked
                    ? `${node.pointsCount} pt`
                    : `F${node.unlockedAtStage}`}
                </text>

                {/* Node Name & Technical Sublabel */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className="fill-[var(--bp-text)] text-[10.2px] font-bold"
                >
                  {t(node.label, locale)}
                </text>
                <text
                  x="0"
                  y="17.5"
                  textAnchor="middle"
                  className="font-mono-tech fill-[var(--bp-text-muted)] text-[8.2px]"
                >
                  {t(node.sublabel, locale)}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
