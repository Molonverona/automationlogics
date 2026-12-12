"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { Locale, ProtocolDefinition, SemanticColor } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface StepCaptionProps {
  protocol: ProtocolDefinition;
  activeStepIndex: number;
  visitedSteps: number[];
  accent: SemanticColor;
  isPlaying: boolean;
  isAtEnd: boolean;
  locale: Locale;
  onGoToStep: (idx: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}

/**
 * Non-overlapping narrative & step-timeline strip docked below the diagram canvas
 * so topology nodes and callouts are never covered on any screen size.
 */
export default function StepCaption({
  protocol,
  activeStepIndex,
  visitedSteps,
  accent,
  isPlaying,
  isAtEnd,
  locale,
  onGoToStep,
  onPrev,
  onNext,
  onTogglePlay,
}: StepCaptionProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const step = protocol.steps[activeStepIndex] ?? protocol.steps[0];
  const accentHex = SEMANTIC_COLOR_STYLES[accent].hex;
  const total = protocol.steps.length;

  useEffect(() => {
    setExpanded(false);
  }, [protocol.id, activeStepIndex]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="shrink-0 border-t border-[var(--bp-border)] bg-[var(--bp-surface)]/95 px-3.5 py-2.5">
      <div className="flex items-start gap-2.5">
        <span
          className="mt-0.5 shrink-0 rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white"
          style={{ backgroundColor: accentHex }}
        >
          {activeStepIndex + 1}/{total}
        </span>

        <div
          key={`${protocol.id}-${activeStepIndex}`}
          className="min-w-0 flex-1 animate-fade-in"
        >
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h3 className="text-xs sm:text-sm font-bold leading-tight text-[var(--bp-text)]">
              {t(step.title, locale)}
            </h3>
            <span className="hidden sm:inline font-mono-tech text-[10.5px] text-[var(--bp-text-muted)]">
              {t(step.subtitle, locale)}
            </span>
          </div>
          <p
            className={`mt-0.5 text-[11.5px] leading-relaxed text-[var(--bp-text-muted)] ${
              expanded ? "" : "line-clamp-1 sm:line-clamp-2"
            }`}
          >
            {t(step.explanation, locale)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="hidden sm:inline font-mono-tech text-[10px] font-semibold text-blue-500 hover:underline px-1"
          >
            {expanded ? t(UI_TEXT.showLess, locale) : t(UI_TEXT.showMore, locale)}
          </button>

          <button
            type="button"
            onClick={copyLink}
            title={t(UI_TEXT.copyLink, locale)}
            aria-label={t(UI_TEXT.copyLink, locale)}
            className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono-tech text-[10px] transition-colors ${
              copied
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-500"
                : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-blue-500 hover:text-[var(--bp-text)]"
            }`}
          >
            {copied ? (
              <Check className="h-3 w-3" />
            ) : (
              <Link2 className="h-3 w-3" />
            )}
            <span className="hidden md:inline">
              {copied ? t(UI_TEXT.linkCopied, locale) : "Link"}
            </span>
          </button>
        </div>
      </div>

      {/* Segmented Step Timeline + Quick Controls */}
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={activeStepIndex === 0}
          aria-label={t(UI_TEXT.prevStep, locale)}
          title={`${t(UI_TEXT.prevStep, locale)} (←)`}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div
          className="flex flex-1 items-center gap-1"
          role="tablist"
          aria-label="Steps"
        >
          {protocol.steps.map((s, idx) => {
            const active = idx === activeStepIndex;
            const visited = visitedSteps.includes(idx);
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onGoToStep(idx)}
                title={`${idx + 1}. ${t(s.title, locale)}`}
                aria-label={`${t(UI_TEXT.goToStep, locale)} ${idx + 1}: ${t(s.title, locale)}`}
                className="group flex-1 py-1"
              >
                <span
                  className={`block h-1.5 w-full rounded-full transition-all group-hover:h-2 ${
                    active
                      ? ""
                      : visited
                      ? "bg-emerald-500/60"
                      : "bg-[var(--bp-border-strong)]"
                  }`}
                  style={active ? { backgroundColor: accentHex } : undefined}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex h-6 shrink-0 items-center gap-1 rounded bg-[#2563eb] px-2.5 font-mono-tech text-[10px] font-bold text-white hover:bg-blue-500 transition-colors"
        >
          {isPlaying ? (
            <Pause className="h-3 w-3" />
          ) : isAtEnd ? (
            <RotateCcw className="h-3 w-3" />
          ) : (
            <Play className="h-3 w-3" />
          )}
          <span className="hidden sm:inline">
            {isPlaying
              ? t(UI_TEXT.pause, locale)
              : isAtEnd
              ? t(UI_TEXT.replay, locale)
              : t(UI_TEXT.play, locale)}
          </span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={isAtEnd}
          aria-label={t(UI_TEXT.nextStep, locale)}
          title={`${t(UI_TEXT.nextStep, locale)} (→)`}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
