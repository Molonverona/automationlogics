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

interface BacsSynopticViewProps {
  nodes: CampusNode[];
  links: CampusLink[];
  stage: IntegrationStage;
  selectedNodeId: string | null;
  locale: Locale;
  onSelectNode: (nodeId: string) => void;
  onSelectChain: (chainId: string) => void;
}

const clampZoom = (k: number) => Math.min(2.3, Math.max(0.65, k));

export default function BacsSynopticView({
  nodes,
  links,
  stage,
  selectedNodeId,
  locale,
  onSelectNode,
  onSelectChain,
}: BacsSynopticViewProps) {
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

  const tiers = [
    {
      tier: 4,
      y: 22,
      h: 108,
      unlocked: currentStage >= 7,
      color: "#10b981",
      label:
        locale === "it"
          ? "LIVELLO 4 · MANAGEMENT, SUPERVISIONE BMS/SCADA & CLOUD ANALYTICS (ISO 52120)"
          : "LEVEL 4 · MANAGEMENT, UNIFIED BMS/SCADA & CLOUD ANALYTICS (ISO 52120)",
    },
    {
      tier: 3,
      y: 146,
      h: 112,
      unlocked: currentStage >= 6,
      color: "#3b82f6",
      label:
        locale === "it"
          ? "LIVELLO 3 · DORSALE IP CONVERGENTE (BACNET/IP · OPC UA · MODBUS TCP · KNXNET/IP · ETHERNET/IP)"
          : "LEVEL 3 · CONVERGED IP BACKBONE (BACNET/IP · OPC UA · MODBUS TCP · KNXNET/IP · ETHERNET/IP)",
    },
    {
      tier: 2,
      y: 274,
      h: 124,
      unlocked: currentStage >= 1,
      color: "#06b6d4",
      label:
        locale === "it"
          ? "LIVELLO 2 · AUTOMAZIONE LOCALE: CONTROLLORI DDC, PLC DI LINEA & GATEWAY MULTIPROTOCOLLO"
          : "LEVEL 2 · AUTOMATION: PLANT DDCs, LINE PLCs & MULTI-PROTOCOL GATEWAYS",
    },
    {
      tier: 1,
      y: 414,
      h: 130,
      unlocked: currentStage >= 1,
      color: "#f59e0b",
      label:
        locale === "it"
          ? "LIVELLO 1 · CAMPO: DALI-2 · KNX TP · M-BUS · MODBUS RTU · BACNET MS/TP · IO-LINK · ETHERCAT · PROFINET · CANOPEN · LORA"
          : "LEVEL 1 · FIELD: DALI-2 · KNX TP · M-BUS · MODBUS RTU · BACNET MS/TP · IO-LINK · ETHERCAT · PROFINET · CANOPEN · LORA",
    },
  ];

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
          <filter id="synoptic-glow" x="-30%" y="-30%" width="160%" height="160%">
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
          {/* 4 ISO 52120 / BACS Pyramid Horizontal Bands */}
          {tiers.map((band) => (
            <g key={band.tier} opacity={band.unlocked ? 1 : 0.3}>
              <rect
                x="24"
                y={band.y}
                width="952"
                height={band.h}
                rx="9"
                fill="var(--bp-surface)"
                fillOpacity="0.4"
                stroke={band.color}
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              <text
                x="38"
                y={band.y + 15}
                style={{ fill: band.color }}
                className="font-mono-tech text-[8.6px] font-bold tracking-wider"
              >
                {band.label}
              </text>
            </g>
          ))}

          {/* Core IP Bus Horizontal Trunk Line inside Level 3 */}
          <line
            x1="120"
            y1="205"
            x2="880"
            y2="205"
            stroke={currentStage >= 6 ? "#3b82f6" : "var(--bp-border-strong)"}
            strokeWidth={currentStage >= 6 ? "4" : "2"}
            strokeDasharray={currentStage >= 6 ? undefined : "6 4"}
            opacity={currentStage >= 6 ? 0.85 : 0.25}
          />

          {/* Vertical & Diagonal Risers Across Tiers */}
          {links.map((link, idx) => {
            const fromNode = nodeMap.get(link.from);
            const toNode = nodeMap.get(link.to);
            if (!fromNode || !toNode) return null;

            const unlocked = link.unlockedAtStage <= currentStage;
            const highlighted =
              stage.highlightLinkIds.includes(link.id) || currentStage === 7;
            const colorHex = SEMANTIC_COLOR_STYLES[link.color].hex;

            const p1 = fromNode.synopticPos;
            const p2 = toNode.synopticPos;
            const midY = (p1.y + p2.y) / 2;
            const d =
              Math.abs(p1.y - p2.y) < 16
                ? `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`
                : `M ${p1.x} ${p1.y} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;

            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;

            return (
              <g key={link.id} opacity={unlocked ? 1 : 0.16}>
                <path
                  d={d}
                  fill="none"
                  stroke={unlocked ? colorHex : "var(--bp-wire)"}
                  strokeWidth={highlighted && unlocked ? 2.5 : 1.7}
                  strokeDasharray={
                    link.medium === "wireless" ? "6 4" : undefined
                  }
                  className={unlocked && highlighted ? "animate-dash-flow" : ""}
                />

                {unlocked && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-50"
                      y="-8"
                      width="100"
                      height="16"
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
                      className="font-mono-tech text-[7.8px] font-bold"
                    >
                      {link.protocolLabel}
                    </text>
                  </g>
                )}

                {unlocked && !reducedMotion && (
                  <circle
                    r={currentStage === 7 ? "3.8" : "4.6"}
                    fill={colorHex}
                    filter="url(#synoptic-glow)"
                  >
                    <animateMotion
                      dur={`${1.8 + (idx % 5) * 0.3}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Synoptic Nodes */}
          {nodes.map((node) => {
            const unlocked = node.unlockedAtStage <= currentStage;
            const isSelected = selectedNodeId === node.id;
            const accentHex = SEMANTIC_COLOR_STYLES[node.accent].hex;
            const { x, y } = node.synopticPos;
            const w = node.id === "core-switch" ? 210 : 142;

            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                opacity={unlocked ? 1 : 0.25}
                onClick={() => {
                  onSelectNode(node.id);
                  if (node.translationChainId) {
                    onSelectChain(node.translationChainId);
                  }
                }}
                className="cursor-pointer"
              >
                <rect
                  x={-w / 2}
                  y="-24"
                  width={w}
                  height="48"
                  rx="7"
                  className="fill-[var(--bp-surface)]"
                  stroke={
                    isSelected
                      ? "#f59e0b"
                      : unlocked
                      ? accentHex
                      : "var(--bp-border-strong)"
                  }
                  strokeWidth={isSelected ? "2.2" : unlocked ? "1.5" : "1"}
                />

                <text
                  x="0"
                  y="-3"
                  textAnchor="middle"
                  className="fill-[var(--bp-text)] text-[9.8px] font-bold"
                >
                  {t(node.label, locale)}
                </text>
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  className="font-mono-tech fill-[var(--bp-text-muted)] text-[8px]"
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
