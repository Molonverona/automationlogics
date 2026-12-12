"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Check, Filter, X } from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { DOMAIN_LABELS, UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";
import type { DomainFilter } from "./ProtocolSidebar";

interface CompareMatrixProps {
  protocols: ProtocolDefinition[];
  locale: Locale;
  onSelectProtocol: (protocolId: string) => void;
  onClose: () => void;
}

export default function CompareMatrix({
  protocols,
  locale,
  onSelectProtocol,
  onClose,
}: CompareMatrixProps) {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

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
    <div className="flex h-full flex-col bg-[var(--bp-bg)] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bp-border)] bg-[var(--bp-surface)] px-5 py-3">
        <div>
          <h1 className="text-sm font-bold text-[var(--bp-text)]">
            {t(UI_TEXT.compareTitle, locale)}
          </h1>
          <p className="text-xs text-[var(--bp-text-muted)]">
            {t(UI_TEXT.compareSubtitle, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] p-0.5">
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
                      ? "bg-blue-600 text-white"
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

          {pinnedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setPinnedIds([])}
              className="rounded border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-blue-500"
            >
              {t(UI_TEXT.compareFocusClear, locale)} ({pinnedIds.length})
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--bp-text)] hover:border-blue-500"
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
                  ? "bg-blue-600 border-blue-500 text-white"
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
        <div className="overflow-x-auto rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[var(--bp-surface-alt)] border-b border-[var(--bp-border)] font-mono-tech text-[10px] uppercase tracking-wider text-[var(--bp-text-muted)]">
              <tr>
                <th className="p-3 min-w-[165px]">Protocollo</th>
                <th className="p-3 min-w-[115px]">Dominio</th>
                <th className="p-3 min-w-[175px]">{t(UI_TEXT.specs.medium, locale)}</th>
                <th className="p-3 min-w-[140px]">{t(UI_TEXT.specs.speed, locale)}</th>
                <th className="p-3 min-w-[130px]">{t(UI_TEXT.specs.distance, locale)}</th>
                <th className="p-3 min-w-[160px]">{t(UI_TEXT.specs.determinism, locale)}</th>
                <th className="p-3 min-w-[140px]">{t(UI_TEXT.specs.port, locale)}</th>
                <th className="p-3 min-w-[230px]">{t(UI_TEXT.whenToChoose, locale)}</th>
                <th className="p-3 w-24 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bp-border)]/70">
              {visibleProtocols.map((p) => {
                const style = SEMANTIC_COLOR_STYLES[p.accent];
                return (
                  <tr
                    key={p.id}
                    className="hover:bg-[var(--bp-surface-alt)]/50 transition-colors"
                  >
                    <td className="p-3 align-top">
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
                        className="inline-flex items-center gap-1 rounded bg-blue-600/15 border border-blue-500/40 px-2 py-1 font-mono-tech text-[10px] font-semibold text-blue-500 hover:bg-blue-600 hover:text-white transition-colors"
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
    </div>
  );
}
