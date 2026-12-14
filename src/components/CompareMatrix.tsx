"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Compass, Filter, X } from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { DOMAIN_LABELS, UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";
import type { DomainFilter } from "./ProtocolSidebar";
import BacsHelpLogo from "./BacsHelpLogo";

interface CompareMatrixProps {
  protocols: ProtocolDefinition[];
  selectedProtocolId?: string;
  initialPinnedIds?: string[];
  locale: Locale;
  onSelectProtocol: (protocolId: string) => void;
  onOpenWizard?: () => void;
  onClose: () => void;
}

export default function CompareMatrix({
  protocols,
  selectedProtocolId,
  initialPinnedIds,
  locale,
  onSelectProtocol,
  onOpenWizard,
  onClose,
}: CompareMatrixProps) {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [pinnedIds, setPinnedIds] = useState<string[]>(
    () => initialPinnedIds ?? [],
  );

  useEffect(() => {
    if (initialPinnedIds && initialPinnedIds.length > 0) {
      setPinnedIds(initialPinnedIds);
    }
  }, [initialPinnedIds]);

  const visibleProtocols = useMemo(() => {
    const base =
      domainFilter === "all"
        ? protocols
        : protocols.filter((p) => p.domains.includes(domainFilter));
    if (pinnedIds.length > 0) {
      return protocols.filter((p) => pinnedIds.includes(p.id));
    }
    return base;
  }, [protocols, domainFilter, pinnedIds]);

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="flex h-full flex-col bg-[var(--bp-bg)] overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bp-border)] bg-[var(--bp-surface)] px-5 py-3">
        <div>
          <h1 className="font-display text-sm sm:text-base font-bold text-[var(--bp-text)]">
            {t(UI_TEXT.compareTitle, locale)}
          </h1>
          <p className="text-xs text-[var(--bp-text-muted)]">
            {t(UI_TEXT.compareSubtitle, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] p-0.5">
            <Filter className="ml-1.5 h-3 w-3 text-[var(--bp-text-muted)]" />
            {(["all", "building", "industrial", "wireless"] as DomainFilter[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setPinnedIds([]);
                    setDomainFilter(f);
                  }}
                  className={`rounded px-2 py-1 font-mono-tech text-[10px] font-semibold transition-colors ${
                    domainFilter === f && pinnedIds.length === 0
                      ? "bg-[#2563eb] text-white"
                      : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                  }`}
                >
                  {f === "all"
                    ? t(UI_TEXT.filterAll, locale)
                    : f === "building"
                    ? t(UI_TEXT.filterBuilding, locale)
                    : f === "industrial"
                    ? t(UI_TEXT.filterIndustrial, locale)
                    : t(UI_TEXT.filterWireless, locale)}
                </button>
              ),
            )}
          </div>

          {onOpenWizard && (
            <button
              type="button"
              onClick={onOpenWizard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/12 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[var(--bp-emerald)] hover:bg-emerald-600 hover:text-white transition-colors"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>
                {locale === "it"
                  ? "Non sai quale scegliere? Apri il Wizard →"
                  : "Not sure? Open Selection Wizard →"}
              </span>
            </button>
          )}

          {pinnedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setPinnedIds([])}
              className="rounded-lg border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-blue-500"
            >
              {t(UI_TEXT.compareFocusClear, locale)} ({pinnedIds.length})
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--bp-text)] hover:border-blue-500"
          >
            <X className="h-3.5 w-3.5" />
            {t(UI_TEXT.close, locale)}
          </button>
        </div>
      </div>

      {/* Quick Pin Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/40 px-5 py-2">
        <span className="font-mono-tech text-[10px] uppercase text-[var(--bp-text-muted)] shrink-0 mr-1">
          {t(UI_TEXT.compareSelectHint, locale)} ({pinnedIds.length}/4):
        </span>
        {protocols.map((p) => {
          const active = pinnedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => togglePin(p.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] shrink-0 transition-colors ${
                active
                  ? "bg-[#2563eb] border-blue-500 text-white"
                  : "border-[var(--bp-border)] bg-[var(--bp-surface)] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
              }`}
            >
              {active && <Check className="h-2.5 w-2.5" />}
              {p.shortName}
            </button>
          );
        })}
      </div>

      {/* Comparison Table */}
      <div className="flex-1 overflow-auto p-4">
        <div className="overflow-x-auto rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)] shadow-panel">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[var(--bp-surface-alt)] border-b border-[var(--bp-border)] font-mono-tech text-[10px] uppercase tracking-wider text-[var(--bp-text-muted)]">
              <tr>
                <th className="sticky left-0 z-20 bg-[var(--bp-surface-alt)] p-3 min-w-[165px]">
                  {t(UI_TEXT.colProtocol, locale)}
                </th>
                <th className="p-3 min-w-[115px]">{t(UI_TEXT.colDomain, locale)}</th>
                <th className="p-3 min-w-[175px]">{t(UI_TEXT.specs.medium, locale)}</th>
                <th className="p-3 min-w-[140px]">{t(UI_TEXT.specs.speed, locale)}</th>
                <th className="p-3 min-w-[130px]">{t(UI_TEXT.specs.distance, locale)}</th>
                <th className="p-3 min-w-[160px]">{t(UI_TEXT.specs.determinism, locale)}</th>
                <th className="p-3 min-w-[140px]">{t(UI_TEXT.specs.port, locale)}</th>
                <th className="p-3 min-w-[230px]">{t(UI_TEXT.whenToChoose, locale)}</th>
                <th className="p-3 w-28 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bp-border)]/70">
              {visibleProtocols.map((p) => {
                const style = SEMANTIC_COLOR_STYLES[p.accent];
                const isCurrent = p.id === selectedProtocolId;
                return (
                  <tr
                    key={p.id}
                    className={`transition-colors ${
                      isCurrent
                        ? "bg-blue-600/10"
                        : "hover:bg-[var(--bp-surface-alt)]/50"
                    }`}
                  >
                    <td className="sticky left-0 z-[5] bg-[var(--bp-surface)] p-3 align-top border-r border-[var(--bp-border)]/40">
                      <div className="font-bold text-[var(--bp-text)]">{p.name}</div>
                      <div className="font-mono-tech text-[10px] text-[var(--bp-text-muted)] mt-0.5">
                        OSI: {p.specs.osiLayers.join(", ")}
                      </div>
                    </td>
                    <td className="p-3 align-top">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 font-mono-tech text-[9.5px] uppercase border ${style.bgClass} ${style.borderClass} ${style.textClass}`}
                      >
                        {t(DOMAIN_LABELS[p.primaryDomain], locale)}
                      </span>
                    </td>
                    <td className="p-3 align-top text-[var(--bp-text)]">
                      {t(p.specs.medium, locale)}
                    </td>
                    <td className="p-3 align-top font-mono-tech text-[11px] text-[var(--bp-text)]">
                      {p.specs.speed}
                    </td>
                    <td className="p-3 align-top font-mono-tech text-[11px] text-[var(--bp-text)]">
                      {p.specs.maxDistance}
                    </td>
                    <td className="p-3 align-top text-[var(--bp-text)]">
                      {t(p.specs.determinism, locale)}
                    </td>
                    <td className="p-3 align-top font-mono-tech text-[11px] text-blue-500">
                      {p.specs.portOrEtherType}
                    </td>
                    <td className="p-3 align-top text-[11px] leading-snug text-[var(--bp-text-muted)]">
                      {t(p.specs.whenToChoose, locale)}
                    </td>
                    <td className="p-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onSelectProtocol(p.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-blue-600/15 border border-blue-500/40 px-2 py-1 font-mono-tech text-[10px] font-semibold text-blue-500 hover:bg-[#2563eb] hover:text-white transition-colors"
                      >
                        {t(UI_TEXT.openInExplorer, locale)}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* BacsHelp & Giuliano Molon Attribution Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bp-border)] bg-[var(--bp-surface)] px-5 py-2 text-[11px]">
        <div className="flex items-center gap-2.5">
          <BacsHelpLogo size="sm" showSubtitle={false} />
          <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
            {t(UI_TEXT.compareCuratedBy, locale)}
          </span>
        </div>
        <a
          href="https://www.bacshelp.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] font-bold text-blue-500 hover:underline"
        >
          <span>www.bacshelp.com</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
