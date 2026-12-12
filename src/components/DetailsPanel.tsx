"use client";

import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  GitCompare,
  Layers,
  Microscope,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import type {
  Locale,
  ProtocolDefinition,
  ProtocolFrame,
  ProtocolStep,
} from "@/types/protocol";
import { DOMAIN_LABELS, UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

export type DetailsMode = "overview" | "step" | "summary";

interface DetailsPanelProps {
  protocol: ProtocolDefinition;
  activeStep: ProtocolStep;
  activeStepIndex: number;
  activeFrame: ProtocolFrame;
  mode: DetailsMode;
  locale: Locale;
  onChangeMode: (mode: DetailsMode) => void;
  onInspectFrame: (frameId: string) => void;
  onOpenCompare: () => void;
  onNextProtocol: () => void;
}

export default function DetailsPanel({
  protocol,
  activeStep,
  activeStepIndex,
  activeFrame,
  mode,
  locale,
  onChangeMode,
  onInspectFrame,
  onOpenCompare,
  onNextProtocol,
}: DetailsPanelProps) {
  const frameColor = SEMANTIC_COLOR_STYLES[activeFrame.color];
  const frameTotalBytes = activeFrame.layers.reduce(
    (sum, l) => sum + l.bytes.length,
    0,
  );

  return (
    <aside className="flex h-full flex-col border-l border-[var(--bp-border)] bg-[var(--bp-surface)] overflow-hidden">
      {/* Header Switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--bp-border)] px-3.5 py-2.5 bg-[var(--bp-surface-alt)]/50">
        <div className="flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] p-0.5">
          <button
            type="button"
            onClick={() => onChangeMode("overview")}
            className={`rounded px-2 py-1 font-mono-tech text-[10px] font-semibold transition-colors ${
              mode === "overview"
                ? "bg-blue-600 text-white"
                : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
            }`}
          >
            {t(UI_TEXT.overviewTab, locale)}
          </button>
          <button
            type="button"
            onClick={() => onChangeMode("step")}
            className={`rounded px-2 py-1 font-mono-tech text-[10px] font-semibold transition-colors ${
              mode === "step"
                ? "bg-blue-600 text-white"
                : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
            }`}
          >
            {t(UI_TEXT.stepDetailsTab, locale)}
          </button>
        </div>

        <span className="font-mono-tech text-[10px] font-semibold text-blue-500">
          {t(UI_TEXT.stepOf, locale)} {activeStepIndex + 1} {t(UI_TEXT.of, locale)}{" "}
          {protocol.steps.length}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {mode === "overview" && (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                {protocol.domains.map((dom) => (
                  <span
                    key={dom}
                    className="rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-1.5 py-0.5 font-mono-tech text-[9px] uppercase text-[var(--bp-text-muted)]"
                  >
                    {t(DOMAIN_LABELS[dom], locale)}
                  </span>
                ))}
              </div>
              <h2 className="text-base font-bold text-[var(--bp-text)]">
                {protocol.name}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--bp-text-muted)]">
                {t(protocol.summary, locale)}
              </p>
            </div>

            {/* Key Specs Table */}
            <div className="rounded border border-[var(--bp-border)] bg-[var(--bp-bg)]/50 divide-y divide-[var(--bp-border)]">
              {[
                { k: t(UI_TEXT.specs.osi, locale), v: t(protocol.specs.osiLabel, locale) },
                { k: t(UI_TEXT.specs.medium, locale), v: t(protocol.specs.medium, locale) },
                { k: t(UI_TEXT.specs.speed, locale), v: protocol.specs.speed },
                { k: t(UI_TEXT.specs.distance, locale), v: protocol.specs.maxDistance },
                { k: t(UI_TEXT.specs.nodes, locale), v: protocol.specs.maxNodes },
                { k: t(UI_TEXT.specs.topology, locale), v: t(protocol.specs.topology, locale) },
                { k: t(UI_TEXT.specs.determinism, locale), v: t(protocol.specs.determinism, locale) },
                { k: t(UI_TEXT.specs.port, locale), v: protocol.specs.portOrEtherType },
                { k: t(UI_TEXT.specs.standard, locale), v: protocol.specs.standard },
              ].map((row) => (
                <div
                  key={row.k}
                  className="grid grid-cols-12 gap-2 px-3 py-1.5 text-[11px]"
                >
                  <span className="col-span-5 font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)]">
                    {row.k}
                  </span>
                  <span className="col-span-7 font-medium text-[var(--bp-text)] break-words">
                    {row.v}
                  </span>
                </div>
              ))}
            </div>

            {/* Pros & Cons */}
            <div className="space-y-2.5">
              <div className="rounded border border-emerald-500/30 bg-emerald-500/8 p-2.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase text-emerald-500 mb-1.5">
                  <ThumbsUp className="h-3 w-3" />
                  {t(UI_TEXT.pros, locale)}
                </div>
                <ul className="space-y-1 text-[11px] text-[var(--bp-text)]">
                  {protocol.specs.pros.map((p, idx) => (
                    <li key={idx} className="leading-snug">
                      • {t(p, locale)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded border border-amber-500/30 bg-amber-500/8 p-2.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase text-amber-500 mb-1.5">
                  <ThumbsDown className="h-3 w-3" />
                  {t(UI_TEXT.cons, locale)}
                </div>
                <ul className="space-y-1 text-[11px] text-[var(--bp-text)]">
                  {protocol.specs.cons.map((c, idx) => (
                    <li key={idx} className="leading-snug">
                      • {t(c, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* When to choose */}
            <div className="rounded border border-blue-500/30 bg-blue-500/8 p-3">
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase text-blue-500 mb-1">
                <Layers className="h-3 w-3" />
                {t(UI_TEXT.whenToChoose, locale)}
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--bp-text)]">
                {t(protocol.specs.whenToChoose, locale)}
              </p>
            </div>
          </>
        )}

        {mode === "step" && (
          <>
            <div>
              <div className="font-mono-tech text-[10px] font-bold tracking-widest text-blue-500 uppercase">
                {t(UI_TEXT.stepOf, locale)} {activeStepIndex + 1} {t(UI_TEXT.of, locale)}{" "}
                {protocol.steps.length}
              </div>
              <h2 className="mt-1 text-base font-bold text-[var(--bp-text)]">
                {t(activeStep.title, locale)}
              </h2>
              <p className="font-mono-tech text-[11px] text-[var(--bp-text-muted)]">
                {t(activeStep.subtitle, locale)}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--bp-text)]">
                {t(activeStep.explanation, locale)}
              </p>
            </div>

            {/* Clickable Active Frame Card */}
            <button
              type="button"
              onClick={() => onInspectFrame(activeFrame.id)}
              className="w-full rounded border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/70 p-3 text-left hover:border-blue-500 transition-colors group"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className="rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-white"
                  style={{ backgroundColor: frameColor.hex }}
                >
                  {activeFrame.protocolTag}
                </span>
                <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
                  #{activeFrame.no} · {frameTotalBytes} B
                </span>
              </div>
              <div className="text-xs font-semibold text-[var(--bp-text)]">
                {activeFrame.messageTitle}
              </div>
              <div className="mt-1 font-mono-tech text-[11px] text-[var(--bp-text-muted)]">
                {activeFrame.sourceLabel} → {activeFrame.destLabel}
              </div>
              <div className="mt-2 flex items-center gap-1 font-mono-tech text-[10px] font-semibold text-blue-500 group-hover:underline">
                <Microscope className="h-3 w-3" />
                {t(UI_TEXT.inspectFrameHint, locale)}
              </div>
            </button>

            {/* Step Key Facts */}
            <div className="rounded border border-[var(--bp-border)] bg-[var(--bp-bg)]/50 divide-y divide-[var(--bp-border)]">
              {activeStep.keyFacts.map((fact, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                >
                  <span className="font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)]">
                    {t(fact.label, locale)}
                  </span>
                  <span className="font-mono-tech font-semibold text-[var(--bp-text)] text-right">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {mode === "summary" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3.5">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-bold text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                {t(UI_TEXT.lessonComplete, locale)}
              </div>
              <h2 className="mt-1.5 text-base font-bold text-[var(--bp-text)]">
                {protocol.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--bp-text-muted)]">
                {t(protocol.specs.whenToChoose, locale)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {protocol.completionMetrics.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-2.5"
                >
                  <div className="font-mono-tech text-[9px] uppercase tracking-wider text-[var(--bp-text-muted)]">
                    {t(m.label, locale)}
                  </div>
                  <div className="mt-1 font-mono-tech text-xs font-bold text-[var(--bp-text)]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onNextProtocol}
                className="flex w-full items-center justify-center gap-2 rounded bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                {t(UI_TEXT.nextProtocol, locale)}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenCompare}
                className="flex w-full items-center justify-center gap-2 rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-3 py-2 text-xs font-semibold text-[var(--bp-text)] hover:border-blue-500 transition-colors"
              >
                <GitCompare className="h-3.5 w-3.5" />
                {t(UI_TEXT.openCompare, locale)}
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
