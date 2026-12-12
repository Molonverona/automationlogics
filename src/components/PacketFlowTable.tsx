"use client";

import React, { useRef } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface PacketFlowTableProps {
  protocol: ProtocolDefinition;
  activeFrameId: string;
  selectedNodeId: string | null;
  isPlaying: boolean;
  isAtEnd: boolean;
  speed: number;
  locale: Locale;
  height?: number;
  collapsed?: boolean;
  compact?: boolean;
  onResizeHeight?: (nextHeight: number) => void;
  onToggleCollapse?: () => void;
  onChangeSpeed: (speed: number) => void;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onSelectFrame: (frameId: string, openInspector?: boolean) => void;
}

export default function PacketFlowTable({
  protocol,
  activeFrameId,
  selectedNodeId,
  isPlaying,
  isAtEnd,
  speed,
  locale,
  height = 215,
  collapsed = false,
  compact = false,
  onResizeHeight,
  onToggleCollapse,
  onChangeSpeed,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onReset,
  onSelectFrame,
}: PacketFlowTableProps) {
  const speeds = [0.5, 1, 1.5, 2];
  const dragStartRef = useRef<{ startY: number; startH: number } | null>(null);

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onResizeHeight) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { startY: e.clientY, startH: height };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !onResizeHeight) return;
    const delta = dragStartRef.current.startY - e.clientY;
    const next = Math.min(480, Math.max(130, dragStartRef.current.startH + delta));
    onResizeHeight(next);
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      dragStartRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const containerStyle = compact
    ? undefined
    : { height: collapsed ? 40 : height };

  return (
    <section
      style={containerStyle}
      className={`flex flex-col border-t border-[var(--bp-border)] bg-[var(--bp-surface)] ${
        compact ? "h-full" : "shrink-0"
      }`}
    >
      {/* Top Drag Resize Handle (Desktop Only) */}
      {!compact && !collapsed && onResizeHeight && (
        <div
          title={t(UI_TEXT.resizeHint, locale)}
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          onPointerCancel={handleResizePointerUp}
          className="group flex h-1.5 w-full cursor-row-resize items-center justify-center bg-[var(--bp-surface-alt)]/50 hover:bg-blue-600/20"
        >
          <span className="h-0.5 w-10 rounded-full bg-[var(--bp-border-strong)] group-hover:bg-blue-500" />
        </div>
      )}

      {/* Header + Colour Key + Transport Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/60 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {!compact && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={
                collapsed ? t(UI_TEXT.expand, locale) : t(UI_TEXT.collapse, locale)
              }
              aria-label={
                collapsed ? t(UI_TEXT.expand, locale) : t(UI_TEXT.collapse, locale)
              }
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-blue-500 hover:text-[var(--bp-text)]"
            >
              {collapsed ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          <span className="font-mono-tech text-[10px] font-bold tracking-widest uppercase text-[var(--bp-text)]">
            {t(UI_TEXT.packetFlow, locale)}
          </span>

          <div className="hidden lg:flex items-center gap-2.5 text-[10px] text-[var(--bp-text-muted)]">
            {protocol.legend.map((item, idx) => (
              <span key={idx} className="flex items-center gap-1">
                <span
                  className={`h-2 w-2 rounded-full ${SEMANTIC_COLOR_STYLES[item.color].dotClass}`}
                />
                <span>{t(item.label, locale)}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Playback Transport Bar */}
        <div className="flex items-center gap-1.5">
          <select
            value={speed}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="h-7 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] px-1.5 font-mono-tech text-[10px] text-[var(--bp-text)]"
            aria-label="Playback speed"
          >
            {speeds.map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onPrevStep}
            title={t(UI_TEXT.prevStep, locale)}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex h-7 items-center gap-1.5 rounded bg-[#2563eb] px-3 font-mono-tech text-[10px] font-bold text-white hover:bg-blue-500 transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" />
                {t(UI_TEXT.pause, locale)}
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                {isAtEnd ? t(UI_TEXT.replay, locale) : t(UI_TEXT.play, locale)}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNextStep}
            className="inline-flex h-7 items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)] hover:border-blue-500"
          >
            <span>{t(UI_TEXT.step, locale)}</span>
            <SkipForward className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={onReset}
            title={t(UI_TEXT.reset, locale)}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-blue-500 hover:text-[var(--bp-text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Wireshark-style Capture Table */}
      {!collapsed && (
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-[var(--bp-surface)] border-b border-[var(--bp-border)] font-mono-tech text-[9.5px] uppercase tracking-wider text-[var(--bp-text-muted)]">
              <tr>
                <th className="py-1.5 pl-3 pr-2 w-11">{t(UI_TEXT.colNo, locale)}</th>
                {!compact && (
                  <th className="py-1.5 px-2 w-20">{t(UI_TEXT.colTime, locale)}</th>
                )}
                <th className="py-1.5 px-2 w-32">{t(UI_TEXT.colSource, locale)}</th>
                <th className="py-1.5 px-2 w-32">{t(UI_TEXT.colDest, locale)}</th>
                <th className="py-1.5 px-2 w-24">{t(UI_TEXT.colProto, locale)}</th>
                <th className="py-1.5 px-2">{t(UI_TEXT.colInfo, locale)}</th>
                {!compact && (
                  <th className="py-1.5 pl-2 pr-3 w-16 text-right">
                    {t(UI_TEXT.colSize, locale)}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bp-border)]/50 font-mono-tech text-[11px]">
              {protocol.frames.map((frame) => {
                const isActive = frame.id === activeFrameId;
                const style = SEMANTIC_COLOR_STYLES[frame.color];
                const sizeBytes = frame.layers.reduce(
                  (acc, l) => acc + l.bytes.length,
                  0,
                );
                const matchesNode =
                  !selectedNodeId ||
                  frame.fromNodeId === selectedNodeId ||
                  frame.toNodeId === selectedNodeId ||
                  frame.pathNodeIds?.includes(selectedNodeId);

                return (
                  <tr
                    key={frame.id}
                    tabIndex={0}
                    aria-selected={isActive}
                    onClick={() => onSelectFrame(frame.id, true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectFrame(frame.id, true);
                      }
                    }}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? "bg-blue-600/15"
                        : "hover:bg-[var(--bp-surface-alt)]/70"
                    } ${!matchesNode ? "opacity-35" : ""}`}
                  >
                    <td className="py-1.5 pl-3 pr-2">
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: style.hex }}
                      >
                        {frame.no}
                      </span>
                    </td>
                    {!compact && (
                      <td className="py-1.5 px-2 text-[var(--bp-text-muted)]">
                        {frame.time}
                      </td>
                    )}
                    <td className="py-1.5 px-2 text-[var(--bp-text)] truncate max-w-[130px]">
                      {frame.sourceLabel}
                    </td>
                    <td className="py-1.5 px-2 text-[var(--bp-text)] truncate max-w-[130px]">
                      {frame.destLabel}
                    </td>
                    <td
                      className="py-1.5 px-2 font-semibold"
                      style={{ color: style.hex }}
                    >
                      {frame.protocolTag}
                    </td>
                    <td className="py-1.5 px-2 font-sans text-[11px] text-[var(--bp-text)]">
                      {t(frame.info, locale)}
                    </td>
                    {!compact && (
                      <td className="py-1.5 pl-2 pr-3 text-right text-[var(--bp-text-muted)]">
                        {sizeBytes} B
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
