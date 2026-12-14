"use client";

import React from "react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface SequenceDiagramProps {
  protocol: ProtocolDefinition;
  activeFrameId: string;
  locale: Locale;
  onSelectFrame: (frameId: string, openInspector?: boolean) => void;
}

export default function SequenceDiagram({
  protocol,
  activeFrameId,
  locale,
  onSelectFrame,
}: SequenceDiagramProps) {
  const nodes = protocol.nodes;
  const colWidth = 100 / Math.max(nodes.length, 1);

  return (
    <div className="h-full w-full overflow-auto blueprint-grid p-4">
      <div className="mx-auto max-w-4xl rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/95 p-4 shadow-panel">
        {/* Participant Headers */}
        <div
          className="grid gap-2 border-b border-[var(--bp-border)] pb-3"
          style={{
            gridTemplateColumns: `90px repeat(${nodes.length}, minmax(110px, 1fr))`,
          }}
        >
          <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[var(--bp-text-muted)] self-center">
            {locale === "it" ? "TEMPO" : "TIME"}
          </div>
          {nodes.map((node) => (
            <div
              key={node.id}
              className="rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-2 py-1.5 text-center"
            >
              <div className="text-xs font-semibold text-[var(--bp-text)] truncate">
                {node.label}
              </div>
              <div className="font-mono-tech text-[10px] text-[var(--bp-text-muted)] truncate">
                {node.address ?? (node.sublabel ? t(node.sublabel, locale) : "")}
              </div>
            </div>
          ))}
        </div>

        {/* Timeline Rows */}
        <div className="relative mt-2 space-y-2">
          {/* Vertical Lifelines */}
          <div
            className="pointer-events-none absolute inset-0 grid gap-2"
            style={{
              gridTemplateColumns: `90px repeat(${nodes.length}, minmax(110px, 1fr))`,
            }}
          >
            <div />
            {nodes.map((n) => (
              <div key={n.id} className="flex justify-center">
                <div className="h-full w-px border-l border-dashed border-[var(--bp-border-strong)]" />
              </div>
            ))}
          </div>

          {protocol.frames.map((frame) => {
            const fromIdx = Math.max(
              0,
              nodes.findIndex((n) => n.id === frame.fromNodeId),
            );
            const toIdx = Math.max(
              0,
              nodes.findIndex((n) => n.id === frame.toNodeId),
            );
            const isActive = frame.id === activeFrameId;
            const style = SEMANTIC_COLOR_STYLES[frame.color];
            const byteCount = frame.layers.reduce((s, l) => s + l.bytes.length, 0);

            const leftPct = (Math.min(fromIdx, toIdx) + 0.5) * colWidth;
            const widthPct = Math.max(Math.abs(toIdx - fromIdx) * colWidth, 12);
            const forward = toIdx >= fromIdx;
            const labelText = `${frame.protocolTag}: ${frame.messageTitle}`;

            return (
              <button
                key={frame.id}
                type="button"
                title={labelText}
                onClick={() => onSelectFrame(frame.id, true)}
                className={`relative z-10 grid w-full items-center gap-2 rounded-lg py-2.5 text-left transition-colors ${
                  isActive
                    ? "bg-blue-600/12 ring-1 ring-blue-500/50"
                    : "hover:bg-[var(--bp-surface-alt)]/60"
                }`}
                style={{ gridTemplateColumns: `90px 1fr` }}
              >
                <div className="pl-2 font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                  <div>#{frame.no} · {frame.time}</div>
                  <div className="text-[9px] opacity-75">{byteCount} B</div>
                </div>

                <div className="relative h-9 w-full">
                  <div
                    className="absolute top-[65%] -translate-y-1/2 flex items-center"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                    }}
                  >
                    {!forward && (
                      <span
                        className="h-0 w-0 border-y-[5px] border-y-transparent border-r-[8px]"
                        style={{ borderRightColor: style.hex }}
                      />
                    )}
                    <div
                      className="relative h-0.5 flex-1 overflow-hidden"
                      style={{ backgroundColor: style.hex }}
                    >
                      {isActive && (
                        <span
                          className="animate-seq-travel absolute top-1/2 -translate-y-1/2 h-2 w-4 rounded-full bg-white/90"
                          style={{
                            animationDirection: forward ? "normal" : "reverse",
                          }}
                        />
                      )}
                    </div>
                    {forward && (
                      <span
                        className="h-0 w-0 border-y-[5px] border-y-transparent border-l-[8px]"
                        style={{ borderLeftColor: style.hex }}
                      />
                    )}
                  </div>

                  {/* Pill Label Centered Above Arrow */}
                  <div
                    className="absolute top-0 -translate-x-1/2 max-w-[90%] truncate whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-white shadow"
                    style={{
                      left: `${leftPct + widthPct / 2}%`,
                      backgroundColor: style.hex,
                    }}
                  >
                    {labelText}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
