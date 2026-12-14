"use client";

import React, { useEffect, useRef, useState } from "react";
import { Info, Maximize, ZoomIn, ZoomOut } from "lucide-react";
import type {
  DeviceKind,
  Locale,
  ProtocolDefinition,
  ProtocolFrame,
  ProtocolStep,
  TopologyLink,
  TopologyNode,
} from "@/types/protocol";
import { t, UI_TEXT } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";
import { useReducedMotion } from "@/hooks/useMediaQuery";

interface IsometricTopologyProps {
  protocol: ProtocolDefinition;
  activeStep: ProtocolStep;
  activeFrame: ProtocolFrame;
  selectedNodeId: string | null;
  locale: Locale;
  onSelectNode: (nodeId: string | null) => void;
  onInspectFrame: (frameId: string) => void;
}

function renderIsometricIcon(kind: DeviceKind, active: boolean) {
  const strokeClass = active
    ? "stroke-blue-500 dark:stroke-blue-300"
    : "stroke-[var(--bp-node-stroke)]";
  const fillTop = active ? "fill-blue-500/25" : "fill-[var(--bp-surface-alt)]";
  const fillLeft = active ? "fill-blue-600/20" : "fill-[var(--bp-node-fill)]";

  switch (kind) {
    case "plc":
    case "bms":
      return (
        <g>
          <polygon points="0,-32 34,-16 0,0 -34,-16" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-34,-16 0,0 0,24 -34,8" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="0,0 34,-16 34,8 0,24" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <line x1="-22" y1="-4" x2="-8" y2="3" className={strokeClass} strokeWidth="1.2" />
          <line x1="-22" y1="2" x2="-8" y2="9" className={strokeClass} strokeWidth="1.2" />
          <circle cx="12" cy="4" r="2.2" className={active ? "fill-emerald-400" : "fill-blue-400/70"} />
          <circle cx="20" cy="0" r="2.2" className={kind === "bms" ? "fill-emerald-400" : "fill-amber-400"} />
        </g>
      );
    case "switch":
    case "gateway":
      return (
        <g>
          <polygon points="0,-24 38,-8 0,8 -38,-8" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-38,-8 0,8 0,22 -38,6" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="0,8 38,-8 38,6 0,22" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          {[-24, -15, -6].map((px, i) => (
            <rect
              key={px}
              x={px}
              y={i * 3 - 1}
              width="5"
              height="4"
              rx="0.8"
              className={active ? "fill-emerald-400" : "fill-blue-400/60"}
            />
          ))}
        </g>
      );
    case "drive":
    case "actuator":
      return (
        <g>
          <polygon points="0,-30 28,-16 0,-2 -28,-16" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-28,-16 0,-2 0,24 -28,10" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="0,-2 28,-16 28,10 0,24" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <circle cx="14" cy="4" r="6" className={`fill-none ${strokeClass}`} strokeWidth="1.4" />
          <circle cx="14" cy="4" r="2" className={active ? "fill-amber-400" : "fill-blue-400/70"} />
        </g>
      );
    case "meter":
      return (
        <g>
          <polygon points="0,-28 26,-15 0,-2 -26,-15" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-26,-15 0,-2 0,22 -26,9" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="0,-2 26,-15 26,9 0,22" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="6,-2 20,-9 20,2 6,9" className="fill-cyan-500/25 stroke-cyan-400" strokeWidth="1" />
        </g>
      );
    case "lamp":
      return (
        <g>
          <ellipse cx="0" cy="-6" rx="28" ry="14" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <path d="M-24,-4 Q0,18 24,-4" className={`fill-amber-400/20 ${strokeClass}`} strokeWidth="1.4" />
          <circle cx="0" cy="2" r="5" className={active ? "fill-amber-300" : "fill-amber-400/50"} />
        </g>
      );
    case "antenna":
      return (
        <g>
          <polygon points="0,-6 24,6 0,18 -24,6" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <line x1="0" y1="4" x2="0" y2="-28" className={strokeClass} strokeWidth="2" />
          <circle cx="0" cy="-29" r="3" className="fill-purple-400" />
          <path d="M-10,-22 Q0,-34 10,-22" className="fill-none stroke-purple-400" strokeWidth="1.4" />
          <path d="M-16,-18 Q0,-38 16,-18" className="fill-none stroke-purple-400/60" strokeWidth="1.2" />
        </g>
      );
    case "cloud":
      return (
        <g>
          <path
            d="M-22,12 H22 C29,12 34,6 32,-1 C30,-7 24,-10 18,-9 C15,-18 4,-23 -6,-19 C-13,-16 -17,-10 -17,-4 C-24,-3 -29,2 -28,7 C-27,10 -25,12 -22,12 Z"
            className={`${fillTop} ${strokeClass}`}
            strokeWidth="1.6"
          />
          <circle cx="-8" cy="2" r="2.2" className="fill-cyan-400" />
          <circle cx="0" cy="2" r="2.2" className="fill-emerald-400" />
          <circle cx="8" cy="2" r="2.2" className="fill-purple-400" />
        </g>
      );
    case "hmi":
      return (
        <g>
          <polygon points="-28,-22 24,-30 28,6 -24,14" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-22,-17 19,-24 22,1 -19,8" className="fill-blue-500/15 stroke-emerald-400/70" strokeWidth="1" />
          <line x1="0" y1="11" x2="0" y2="22" className={strokeClass} strokeWidth="2" />
          <line x1="-14" y1="22" x2="14" y2="22" className={strokeClass} strokeWidth="1.6" />
        </g>
      );
    default:
      return (
        <g>
          <polygon points="0,-24 22,-12 0,0 -22,-12" className={`${fillTop} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="-22,-12 0,0 0,18 -22,6" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <polygon points="0,0 22,-12 22,6 0,18" className={`${fillLeft} ${strokeClass}`} strokeWidth="1.5" />
          <circle cx="0" cy="-12" r="3.2" className={active ? "fill-emerald-400" : "fill-blue-400/70"} />
        </g>
      );
  }
}

function linkPath(from: TopologyNode, to: TopologyNode, kind: TopologyLink["kind"]) {
  if (kind === "wireless") {
    const mx = (from.x + to.x) / 2;
    const my = Math.min(from.y, to.y) - 52;
    return `M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`;
  }
  if (kind === "ring" && from.x > to.x) {
    const mx = (from.x + to.x) / 2;
    const my = Math.max(from.y, to.y) + 110;
    return `M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`;
  }
  return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
}

const clampZoom = (k: number) => Math.min(2.4, Math.max(0.65, k));

export default function IsometricTopology({
  protocol,
  activeStep,
  activeFrame,
  selectedNodeId,
  locale,
  onSelectNode,
  onInspectFrame,
}: IsometricTopologyProps) {
  const reducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const dragRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  }>({ active: false, startClientX: 0, startClientY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    setView({ x: 0, y: 0, k: 1 });
  }, [protocol.id]);

  const nodeMap = new Map(protocol.nodes.map((n) => [n.id, n]));
  const accentStyle = SEMANTIC_COLOR_STYLES[activeFrame.color];
  const frameTotalBytes = activeFrame.layers.reduce(
    (sum, layer) => sum + layer.bytes.length,
    0,
  );
  const isErrorStep = activeFrame.color === "rose";

  const travelIds =
    activeFrame.pathNodeIds && activeFrame.pathNodeIds.length >= 2
      ? activeFrame.pathNodeIds
      : [activeFrame.fromNodeId, activeFrame.toNodeId];

  const travelCoords = travelIds
    .map((id) => nodeMap.get(id))
    .filter((n): n is TopologyNode => Boolean(n));

  let travelPathD = "";
  if (travelCoords.length >= 2) {
    travelPathD = `M ${travelCoords[0].x} ${travelCoords[0].y}`;
    for (let i = 1; i < travelCoords.length; i++) {
      const prev = travelCoords[i - 1];
      const curr = travelCoords[i];
      const matchLink = protocol.links.find(
        (l) =>
          (l.from === prev.id && l.to === curr.id) ||
          (l.to === prev.id && l.from === curr.id),
      );
      if (matchLink?.kind === "wireless") {
        const mx = (prev.x + curr.x) / 2;
        const my = Math.min(prev.y, curr.y) - 52;
        travelPathD += ` Q ${mx} ${my} ${curr.x} ${curr.y}`;
      } else if (matchLink?.kind === "ring" && prev.x > curr.x) {
        const mx = (prev.x + curr.x) / 2;
        const my = Math.max(prev.y, curr.y) + 110;
        travelPathD += ` Q ${mx} ${my} ${curr.x} ${curr.y}`;
      } else {
        travelPathD += ` L ${curr.x} ${curr.y}`;
      }
    }
  }

  const destNode = travelCoords[travelCoords.length - 1] ?? protocol.nodes[0];

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setView((prev) => {
      const nextK = clampZoom(prev.k * factor);
      const svg = svgRef.current;
      if (!svg) return { ...prev, k: nextK };
      const rect = svg.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 880;
      const cy = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 410;
      const ratio = nextK / prev.k;
      return {
        k: nextK,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  };

  const handleBgPointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: view.x,
      origY: view.y,
    };
  };

  const handleBgPointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!dragRef.current.active) return;
    const svg = svgRef.current;
    const rect = svg?.getBoundingClientRect();
    const scaleX = rect && rect.width > 0 ? 880 / rect.width : 1;
    const scaleY = rect && rect.height > 0 ? 410 / rect.height : 1;
    const dx = (e.clientX - dragRef.current.startClientX) * scaleX;
    const dy = (e.clientY - dragRef.current.startClientY) * scaleY;
    setView((prev) => ({
      ...prev,
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    }));
  };

  const handleBgPointerUp = (e: React.PointerEvent<SVGRectElement>) => {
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
        x: 440 - (440 - prev.x) * ratio,
        y: 205 - (205 - prev.y) * ratio,
      };
    });
  };

  const resetZoom = () => setView({ x: 0, y: 0, k: 1 });

  return (
    <div className="relative h-full w-full select-none overflow-hidden blueprint-grid">
      {/* Top-Right Zoom / Fit / Pan Hint Controls */}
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
        <span
          title={`${t(UI_TEXT.panHint, locale)} · ${t(UI_TEXT.clickNodeHint, locale)}`}
          className="hidden sm:inline-flex h-6 w-6 items-center justify-center rounded text-[var(--bp-text-muted)] cursor-help"
        >
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 880 410"
        onWheel={handleWheel}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="glow-active" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker
            id="packet-arrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={accentStyle.hex} />
          </marker>
        </defs>

        {/* Transparent Pan & Double-Click Surface */}
        <rect
          x="0"
          y="0"
          width="880"
          height="410"
          fill="transparent"
          className="cursor-grab-pan"
          onPointerDown={handleBgPointerDown}
          onPointerMove={handleBgPointerMove}
          onPointerUp={handleBgPointerUp}
          onPointerCancel={handleBgPointerUp}
          onDoubleClick={resetZoom}
        />

        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {/* Physical Links */}
          {protocol.links.map((link) => {
            const from = nodeMap.get(link.from);
            const to = nodeMap.get(link.to);
            if (!from || !to) return null;

            const isActive = activeStep.activeLinkIds.includes(link.id);
            const d = linkPath(from, to, link.kind);
            const mx = (from.x + to.x) / 2;
            const my =
              link.kind === "wireless"
                ? (from.y + to.y) / 2 - 28
                : link.kind === "ring" && from.x > to.x
                ? Math.max(from.y, to.y) + 64
                : (from.y + to.y) / 2 - 12;

            return (
              <g key={link.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={isActive ? accentStyle.hex : "var(--bp-wire)"}
                  strokeWidth={isActive ? 3.2 : 2}
                  strokeDasharray={
                    link.kind === "wireless"
                      ? "6 5"
                      : link.kind === "ring"
                      ? "8 4"
                      : undefined
                  }
                  className={
                    isActive && (link.kind === "wireless" || link.kind === "ring")
                      ? "animate-dash-flow"
                      : ""
                  }
                  filter={isActive ? "url(#glow-active)" : undefined}
                  opacity={isActive ? 0.92 : 0.68}
                />

                {/* Animated signal pulse overlay on EVERY active link (RS-485, Ethernet, Wireless, Ring) */}
                {isActive && !reducedMotion && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                    strokeDasharray="6 18"
                    strokeLinecap="round"
                    className="animate-dash-flow"
                    pointerEvents="none"
                  />
                )}

                {link.label && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-48"
                      y="-10"
                      width="96"
                      height="18"
                      rx="4"
                      className="fill-[var(--bp-surface)] stroke-[var(--bp-border)]"
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      y="2.5"
                      className="font-mono-tech fill-[var(--bp-text-muted)] text-[9.5px]"
                    >
                      {link.label}
                    </text>
                  </g>
                )}

                {link.terminated && (
                  <g transform={`translate(${to.x - 42}, ${to.y - 26})`}>
                    <rect
                      x="-24"
                      y="-8"
                      width="48"
                      height="15"
                      rx="3"
                      className="fill-amber-500/15 stroke-amber-500/50"
                      strokeWidth="0.9"
                    />
                    <text
                      textAnchor="middle"
                      y="2.5"
                      className="font-mono-tech fill-amber-500 text-[8px] font-bold"
                    >
                      {t(UI_TEXT.busTerminator, locale)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Directional Active Travel Path Highlight */}
          {travelPathD && (
            <path
              d={travelPathD}
              fill="none"
              stroke={accentStyle.hex}
              strokeWidth="1.8"
              strokeOpacity="0.55"
              markerEnd="url(#packet-arrow)"
              pointerEvents="none"
            />
          )}

          {/* Animated (or Reduced-Motion Static) Moving Packet Pill + Comet Trail */}
          {travelPathD && !reducedMotion && (
            <g
              key={`${activeStep.id}-${activeFrame.id}`}
              className="cursor-pointer"
              onClick={() => onInspectFrame(activeFrame.id)}
            >
              {/* Soft trailing aura */}
              <circle r="11" fill={accentStyle.hex} opacity="0.22">
                <animateMotion dur="1.7s" repeatCount="indefinite" path={travelPathD} />
              </circle>
              {/* Core glowing packet dot */}
              <circle r="6" fill={accentStyle.hex} stroke="#ffffff" strokeWidth="1.5" filter="url(#glow-active)">
                <animateMotion dur="1.7s" repeatCount="indefinite" path={travelPathD} />
              </circle>
              {/* Floating Tag + Byte Size Pill */}
              <g>
                <animateMotion dur="1.7s" repeatCount="indefinite" path={travelPathD} />
                <rect
                  x="-54"
                  y="-27"
                  width="108"
                  height="18"
                  rx="9"
                  fill={accentStyle.hex}
                  stroke="#ffffff"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-14.5"
                  textAnchor="middle"
                  className="font-mono-tech fill-white text-[8.5px] font-bold"
                >
                  {activeFrame.protocolTag} · {frameTotalBytes}B
                </text>
              </g>
            </g>
          )}

          {travelPathD && reducedMotion && destNode && (
            <g
              transform={`translate(${destNode.x}, ${destNode.y - 38})`}
              className="cursor-pointer"
              onClick={() => onInspectFrame(activeFrame.id)}
            >
              <rect x="-44" y="-10" width="88" height="16" rx="8" fill={accentStyle.hex} />
              <text
                x="0"
                y="1"
                textAnchor="middle"
                className="font-mono-tech fill-white text-[8.5px] font-bold"
              >
                {activeFrame.protocolTag}
              </text>
            </g>
          )}

          {/* Isometric Hardware Nodes */}
          {protocol.nodes.map((node) => {
            const isActive = activeStep.activeNodeIds.includes(node.id);
            const isSelected = selectedNodeId === node.id;
            const callout =
              activeStep.callout?.nodeId === node.id ? activeStep.callout.text : null;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode(isSelected ? null : node.id)}
                className="cursor-pointer group"
              >
                {(isActive || isSelected) && (
                  <>
                    <ellipse
                      cx="0"
                      cy="6"
                      rx="50"
                      ry="25"
                      fill="none"
                      stroke={isSelected ? "#f59e0b" : accentStyle.hex}
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                      opacity="0.85"
                    />
                    {!reducedMotion && (
                      <ellipse
                        cx="0"
                        cy="6"
                        rx="54"
                        ry="28"
                        fill="none"
                        stroke={isErrorStep ? "#f43f5e" : accentStyle.hex}
                        strokeWidth="1.2"
                        className="animate-node-pulse"
                      />
                    )}
                  </>
                )}

                {renderIsometricIcon(node.kind, isActive || isSelected)}

                {callout && (
                  <g
                    transform="translate(0, -52)"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectFrame(activeFrame.id);
                    }}
                  >
                    <rect
                      x="-64"
                      y="-12"
                      width="128"
                      height="20"
                      rx="5"
                      fill={accentStyle.hex}
                    />
                    <text
                      textAnchor="middle"
                      y="1.5"
                      className="font-mono-tech fill-white text-[9.5px] font-bold"
                    >
                      {callout}
                    </text>
                  </g>
                )}

                <g transform="translate(0, 44)">
                  <rect
                    x="-78"
                    y="-12"
                    width="156"
                    height="42"
                    rx="6"
                    className={`transition-colors ${
                      isActive || isSelected
                        ? "fill-[var(--bp-surface)] stroke-blue-500"
                        : "fill-[var(--bp-surface)]/90 stroke-[var(--bp-border)] group-hover:stroke-blue-400"
                    }`}
                    strokeWidth={isActive || isSelected ? "1.5" : "1"}
                  />
                  <text
                    textAnchor="middle"
                    y="3"
                    className="fill-[var(--bp-text)] text-[11px] font-semibold"
                  >
                    {node.label}
                  </text>
                  <text
                    textAnchor="middle"
                    y="19"
                    className="font-mono-tech fill-[var(--bp-text-muted)] text-[9.5px]"
                  >
                    {node.address ?? (node.sublabel ? t(node.sublabel, locale) : "")}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
