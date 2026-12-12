"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Pin, X } from "lucide-react";
import type { FrameLayer, Locale, ProtocolFrame } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface FrameInspectorProps {
  frame: ProtocolFrame;
  totalFrames: number;
  locale: Locale;
  onPrevFrame: () => void;
  onNextFrame: () => void;
  onClose: () => void;
}

interface ByteChunk {
  byte: number;
  layerId: string;
  colorHex: string;
}

function toAscii(b: number): string {
  return b >= 32 && b <= 126 ? String.fromCharCode(b) : ".";
}

export default function FrameInspector({
  frame,
  totalFrames,
  locale,
  onPrevFrame,
  onNextFrame,
  onClose,
}: FrameInspectorProps) {
  const [hoveredLayerId, setHoveredLayerId] = useState<string | null>(null);
  const [pinnedLayerId, setPinnedLayerId] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<boolean>(false);
  const layerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setPinnedLayerId(null);
    setHoveredLayerId(null);
  }, [frame.id]);

  useEffect(() => {
    if (!copiedHex) return;
    const id = setTimeout(() => setCopiedHex(false), 1500);
    return () => clearTimeout(id);
  }, [copiedHex]);

  const activeLayerId = hoveredLayerId ?? pinnedLayerId;

  const { allBytes, totalLen, rows } = useMemo(() => {
    const flat: ByteChunk[] = [];
    for (const layer of frame.layers) {
      const hexColor = SEMANTIC_COLOR_STYLES[layer.color].hex;
      for (const byte of layer.bytes) {
        flat.push({ byte, layerId: layer.id, colorHex: hexColor });
      }
    }

    const chunkRows: Array<{ offset: number; cells: ByteChunk[] }> = [];
    for (let i = 0; i < flat.length; i += 16) {
      chunkRows.push({
        offset: i,
        cells: flat.slice(i, i + 16),
      });
    }

    return {
      allBytes: flat,
      totalLen: flat.length,
      rows: chunkRows,
    };
  }, [frame]);

  const togglePinLayer = (layerId: string) => {
    setPinnedLayerId((prev) => {
      const next = prev === layerId ? null : layerId;
      if (next) {
        layerRefs.current[next]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
      return next;
    });
  };

  const handleCopyHex = async () => {
    try {
      const hexString = allBytes
        .map((c) => c.byte.toString(16).padStart(2, "0").toUpperCase())
        .join(" ");
      await navigator.clipboard.writeText(hexString);
      setCopiedHex(true);
    } catch {
      // clipboard unavailable
    }
  };

  const frameColorStyle = SEMANTIC_COLOR_STYLES[frame.color];

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-[var(--bp-surface)] border-b border-[var(--bp-border)] overflow-hidden animate-fade-in">
      {/* Inspector Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="font-mono-tech flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: frameColorStyle.hex }}
          >
            {frame.no}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono-tech text-xs font-bold text-[var(--bp-text)] truncate">
                {frame.messageTitle}
              </span>
            </div>
            <div className="font-mono-tech text-[11px] text-[var(--bp-text-muted)] truncate">
              {frame.time} · {frame.sourceLabel} → {frame.destLabel} · {frame.protocolTag} · {totalLen} B
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyHex}
            className={`inline-flex h-7 items-center gap-1 rounded border px-2 font-mono-tech text-[10px] font-semibold transition-colors ${
              copiedHex
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-500"
                : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500"
            }`}
          >
            {copiedHex ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>
              {copiedHex ? t(UI_TEXT.hexCopied, locale) : t(UI_TEXT.copyHex, locale)}
            </span>
          </button>

          <button
            type="button"
            onClick={onPrevFrame}
            disabled={frame.no <= 1}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
            aria-label="Previous frame"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-tech px-1 text-[10px] text-[var(--bp-text-muted)]">
            {frame.no}/{totalFrames}
          </span>
          <button
            type="button"
            onClick={onNextFrame}
            disabled={frame.no >= totalFrames}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
            aria-label="Next frame"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] text-[var(--bp-text-muted)] hover:border-rose-500 hover:text-rose-500"
            aria-label="Close frame inspector"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Vantage Point + Proportional Encapsulation Bar */}
      <div className="border-b border-[var(--bp-border)] px-4 py-2.5 bg-[var(--bp-bg)]/40">
        <div className="font-mono-tech text-[11px] text-[var(--bp-text-muted)] mb-2">
          {t(frame.vantagePoint, locale)}
        </div>

        <div className="flex w-full gap-1">
          {frame.layers.map((layer: FrameLayer) => {
            const pct = totalLen > 0 ? Math.max((layer.bytes.length / totalLen) * 100, 8) : 100;
            const hexColor = SEMANTIC_COLOR_STYLES[layer.color].hex;
            const isHighlighted = activeLayerId === layer.id;
            const isPinned = pinnedLayerId === layer.id;

            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => togglePinLayer(layer.id)}
                onMouseEnter={() => setHoveredLayerId(layer.id)}
                onMouseLeave={() => setHoveredLayerId(null)}
                style={{ width: `${pct}%` }}
                className="cursor-pointer text-left transition-opacity"
              >
                <div
                  className={`h-2.5 rounded-sm transition-transform ${
                    isHighlighted ? "scale-y-125 ring-1 ring-white/50" : ""
                  }`}
                  style={{ backgroundColor: hexColor }}
                />
                <div className="mt-1 flex items-center justify-between gap-1 font-mono-tech text-[10px]">
                  <span className="truncate font-semibold text-[var(--bp-text)] flex items-center gap-1">
                    {isPinned && <Pin className="h-2.5 w-2.5 shrink-0 text-blue-400" />}
                    {layer.name}
                  </span>
                  <span className="text-[var(--bp-text-muted)] shrink-0">
                    {layer.bytes.length}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Pane: Dissection (left) + Hex/ASCII Dump (right) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left: Layer-by-Layer Field Dissection */}
        <div className="md:col-span-7 overflow-y-auto border-b md:border-b-0 md:border-r border-[var(--bp-border)] p-4 space-y-4">
          {frame.layers.map((layer) => {
            const hexColor = SEMANTIC_COLOR_STYLES[layer.color].hex;
            const isHighlighted = activeLayerId === layer.id;
            const isPinned = pinnedLayerId === layer.id;

            return (
              <div
                key={layer.id}
                ref={(el) => {
                  layerRefs.current[layer.id] = el;
                }}
                onClick={() => togglePinLayer(layer.id)}
                onMouseEnter={() => setHoveredLayerId(layer.id)}
                onMouseLeave={() => setHoveredLayerId(null)}
                className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                  isHighlighted
                    ? "border-blue-500/70 bg-[var(--bp-surface-alt)]"
                    : "border-[var(--bp-border)] bg-[var(--bp-bg)]/40"
                }`}
              >
                <div
                  className="flex items-center justify-between border-b pb-1.5 mb-2.5"
                  style={{ borderColor: hexColor }}
                >
                  <span
                    className="font-mono-tech text-xs font-bold flex items-center gap-1.5"
                    style={{ color: hexColor }}
                  >
                    {isPinned && <Pin className="h-3 w-3" />}
                    {layer.name} · {layer.bytes.length} byte
                  </span>
                  <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                    {layer.summary}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {layer.fields.map((field, fIdx) => (
                    <div key={fIdx} className="grid grid-cols-12 gap-2 text-xs">
                      <div className="col-span-4 font-medium text-[var(--bp-text-muted)]">
                        {t(field.name, locale)}
                      </div>
                      <div className="col-span-8">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-tech font-semibold text-[var(--bp-text)]">
                            {field.value}
                          </span>
                          {field.isExample && (
                            <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1 py-0.2 font-mono-tech text-[9px] font-bold text-amber-500">
                              {t(UI_TEXT.exampleBadge, locale)}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug text-[var(--bp-text-muted)]">
                          {t(field.description, locale)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Color-coded Hex + ASCII Dump */}
        <div className="md:col-span-5 overflow-y-auto bg-[var(--bp-bg)]/70 p-4">
          <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
            <span className="font-bold tracking-widest">
              {t(UI_TEXT.bytesTitle, locale)}
            </span>
            <span>
              {allBytes.length} {t(UI_TEXT.bytesInFrame, locale)}
            </span>
          </div>

          <div className="space-y-1 font-mono-tech text-[11px] leading-relaxed">
            {rows.map((row) => (
              <div key={row.offset} className="flex items-center gap-3">
                <span className="w-9 shrink-0 text-[var(--bp-text-muted)] select-none">
                  {row.offset.toString(16).padStart(4, "0")}
                </span>
                <div className="flex flex-wrap gap-x-1.5 flex-1">
                  {row.cells.map((cell, cIdx) => {
                    const dimmed =
                      activeLayerId !== null && activeLayerId !== cell.layerId;
                    return (
                      <span
                        key={cIdx}
                        onClick={() => togglePinLayer(cell.layerId)}
                        onMouseEnter={() => setHoveredLayerId(cell.layerId)}
                        onMouseLeave={() => setHoveredLayerId(null)}
                        style={{
                          color: cell.colorHex,
                          opacity: dimmed ? 0.25 : 1,
                        }}
                        className="cursor-pointer transition-opacity"
                      >
                        {cell.byte.toString(16).padStart(2, "0")}
                      </span>
                    );
                  })}
                </div>
                <div className="hidden sm:block shrink-0 text-[var(--bp-text-muted)] border-l border-[var(--bp-border)] pl-2">
                  {row.cells.map((c) => toAscii(c.byte)).join("")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Legend */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--bp-border)] bg-[var(--bp-surface-alt)] px-4 py-1.5 text-[10px] text-[var(--bp-text-muted)]">
        <div className="flex items-center gap-2">
          <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1 font-mono-tech text-[9px] font-bold text-amber-500">
            {t(UI_TEXT.exampleBadge, locale)}
          </span>
          <span>{t(UI_TEXT.exampleLegend, locale)}</span>
        </div>
        <span className="hidden sm:inline font-mono-tech text-[9.5px]">
          ← / → {locale === "it" ? "cambia frame" : "switch frame"} · Esc
        </span>
      </div>
    </div>
  );
}
