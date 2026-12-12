"use client";

import React from "react";
import { Check, ChevronDown, ChevronRight, X } from "lucide-react";
import type { Locale, ProtocolDefinition, ProtocolDomain } from "@/types/protocol";
import { DOMAIN_LABELS, UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

export type DomainFilter = "all" | ProtocolDomain;

interface ProtocolSidebarProps {
  protocols: ProtocolDefinition[];
  selectedProtocolId: string;
  activeStepIndex: number;
  completedStepsByProto: Record<string, number[]>;
  completedProtocols: string[];
  filter: DomainFilter;
  locale: Locale;
  isMobileOpen: boolean;
  onSelectFilter: (filter: DomainFilter) => void;
  onSelectProtocol: (protocolId: string) => void;
  onSelectStep: (stepIndex: number) => void;
  onCloseMobile: () => void;
}

export default function ProtocolSidebar({
  protocols,
  selectedProtocolId,
  activeStepIndex,
  completedStepsByProto,
  completedProtocols,
  filter,
  locale,
  isMobileOpen,
  onSelectFilter,
  onSelectProtocol,
  onSelectStep,
  onCloseMobile,
}: ProtocolSidebarProps) {
  const counts = {
    all: protocols.length,
    building: protocols.filter((p) => p.domains.includes("building")).length,
    industrial: protocols.filter((p) => p.domains.includes("industrial")).length,
    wireless: protocols.filter((p) => p.domains.includes("wireless")).length,
  };

  const filteredProtocols =
    filter === "all"
      ? protocols
      : protocols.filter((p) => p.domains.includes(filter));

  const filterButtons: Array<{ key: DomainFilter; label: string; count: number }> = [
    { key: "all", label: t(UI_TEXT.filterAll, locale), count: counts.all },
    { key: "building", label: t(UI_TEXT.filterBuilding, locale), count: counts.building },
    { key: "industrial", label: t(UI_TEXT.filterIndustrial, locale), count: counts.industrial },
    { key: "wireless", label: t(UI_TEXT.filterWireless, locale), count: counts.wireless },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--bp-surface)] border-r border-[var(--bp-border)]">
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        <span className="font-mono-tech text-[10px] font-semibold tracking-widest text-[var(--bp-text-muted)] uppercase">
          {t(UI_TEXT.sidebarHeader, locale)}
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded p-1 text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Category Filter Grid */}
      <div className="grid grid-cols-2 gap-1 px-3 pb-2.5 border-b border-[var(--bp-border)]">
        {filterButtons.map((btn) => {
          const active = filter === btn.key;
          return (
            <button
              key={btn.key}
              type="button"
              onClick={() => onSelectFilter(btn.key)}
              className={`flex items-center justify-between rounded px-2 py-1 font-mono-tech text-[10px] font-semibold transition-colors border ${
                active
                  ? "bg-blue-600 border-blue-500 text-white"
                  : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
              }`}
            >
              <span className="truncate">{btn.label}</span>
              <span
                className={`ml-1 rounded px-1 text-[9px] ${
                  active ? "bg-white/20 text-white" : "bg-[var(--bp-surface-alt)]"
                }`}
              >
                {btn.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Accordion List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {filteredProtocols.map((proto) => {
          const isSelected = proto.id === selectedProtocolId;
          const isProtoDone = completedProtocols.includes(proto.id);
          const doneSteps = completedStepsByProto[proto.id] ?? [];
          const style = SEMANTIC_COLOR_STYLES[proto.accent];

          return (
            <div
              key={proto.id}
              className={`rounded border transition-colors ${
                isSelected
                  ? "border-blue-500/60 bg-[var(--bp-surface-alt)]"
                  : "border-transparent hover:border-[var(--bp-border)] hover:bg-[var(--bp-surface-alt)]/50"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectProtocol(proto.id)}
                className="flex w-full items-start gap-2 px-2.5 py-2 text-left"
              >
                <span className="mt-0.5 text-[var(--bp-text-muted)]">
                  {isSelected ? (
                    <ChevronDown className="h-3.5 w-3.5 text-blue-500" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-xs font-semibold truncate ${
                        isSelected ? "text-blue-600 dark:text-blue-400" : "text-[var(--bp-text)]"
                      }`}
                    >
                      {proto.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {isProtoDone && (
                        <span
                          className="h-2 w-2 rounded-full bg-emerald-500"
                          title={t(UI_TEXT.lessonComplete, locale)}
                        />
                      )}
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono-tech text-[9px] uppercase border ${style.bgClass} ${style.borderClass} ${style.textClass}`}
                      >
                        {t(DOMAIN_LABELS[proto.primaryDomain], locale)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--bp-text-muted)] line-clamp-1">
                    {t(proto.tagline, locale)}
                  </p>
                </div>
              </button>

              {/* Expanded Steps */}
              {isSelected && (
                <div className="border-t border-[var(--bp-border)]/70 px-2 py-1.5 space-y-0.5">
                  {proto.steps.map((step, idx) => {
                    const stepActive = idx === activeStepIndex;
                    const stepDone = doneSteps.includes(idx);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          onSelectStep(idx);
                          onCloseMobile();
                        }}
                        className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[11px] transition-colors ${
                          stepActive
                            ? "bg-blue-600 text-white font-medium"
                            : "text-[var(--bp-text-muted)] hover:bg-[var(--bp-bg)] hover:text-[var(--bp-text)]"
                        }`}
                      >
                        <span
                          className={`font-mono-tech flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                            stepActive
                              ? "bg-white text-blue-700"
                              : stepDone
                              ? "bg-emerald-500/20 text-emerald-500"
                              : "bg-[var(--bp-bg)] text-[var(--bp-text-muted)] border border-[var(--bp-border)]"
                          }`}
                        >
                          {stepDone && !stepActive ? (
                            <Check className="h-2.5 w-2.5" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <span className="truncate">{t(step.title, locale)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[275px] shrink-0 h-full overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[300px] max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
