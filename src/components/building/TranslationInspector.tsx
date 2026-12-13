"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import type { TranslationChain } from "@/types/building";
import type { Locale } from "@/types/protocol";
import { t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface TranslationInspectorProps {
  chains: TranslationChain[];
  selectedChainId: string;
  currentStage: number;
  locale: Locale;
  onSelectChain: (chainId: string) => void;
}

export default function TranslationInspector({
  chains,
  selectedChainId,
  currentStage,
  locale,
  onSelectChain,
}: TranslationInspectorProps) {
  const activeChain =
    chains.find((c) => c.id === selectedChainId) ?? chains[0];

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Chain Selector Pills */}
      <div className="border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/50 p-3">
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[var(--bp-emerald)] mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {locale === "it"
              ? "ISPETTORE DI TRADUZIONE GATEWAY"
              : "GATEWAY TRANSLATION INSPECTOR"}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {chains.map((chain) => {
            const isSelected = chain.id === activeChain.id;
            const unlocked = chain.unlockedAtStage <= currentStage;
            return (
              <button
                key={chain.id}
                type="button"
                onClick={() => onSelectChain(chain.id)}
                className={`rounded-lg border px-2.5 py-1 text-left font-mono-tech text-[10px] font-semibold transition-colors ${
                  isSelected
                    ? "bg-[#2563eb] border-blue-500 text-white"
                    : unlocked
                    ? "border-[var(--bp-border-strong)] bg-[var(--bp-surface)] text-[var(--bp-text)] hover:border-blue-500"
                    : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] opacity-65 hover:opacity-100"
                }`}
              >
                <span>{t(chain.zoneLabel, locale)}</span>
                {!unlocked && (
                  <span className="ml-1 opacity-75">
                    (F{chain.unlockedAtStage})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hop-by-Hop Conversion Pipeline */}
      <div
        key={activeChain.id}
        className="flex-1 overflow-y-auto p-3.5 space-y-2.5 animate-fade-in"
      >
        <div>
          <h3 className="font-display text-sm font-bold text-[var(--bp-text)] leading-snug">
            {t(activeChain.title, locale)}
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--bp-text-muted)]">
            {t(activeChain.summary, locale)}
          </p>
        </div>

        <div className="pt-1 space-y-1.5">
          {activeChain.hops.map((hop, idx) => {
            const style = SEMANTIC_COLOR_STYLES[hop.color];
            const isLast = idx === activeChain.hops.length - 1;

            return (
              <React.Fragment key={hop.step}>
                <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/65 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-[var(--bp-text-muted)]">
                      {t(hop.tierLabel, locale)} · {t(hop.deviceName, locale)}
                    </span>

                    <Link
                      href={`/?p=${encodeURIComponent(hop.protocolId)}`}
                      title={
                        locale === "it"
                          ? `Apri simulatore byte per ${hop.protocolName}`
                          : `Open byte simulator for ${hop.protocolName}`
                      }
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-tech text-[9.5px] font-bold text-white hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: style.hex }}
                    >
                      <span>{hop.protocolName}</span>
                      <ArrowUpRight className="h-2.5 w-2.5" />
                    </Link>
                  </div>

                  <div className="mt-1 font-mono-tech text-[10px] text-blue-500">
                    {hop.mediumAndPort}
                  </div>

                  {/* Raw Frame / Object / JSON Payload */}
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2.5 py-2 font-mono-tech text-[10.5px] leading-relaxed text-[var(--bp-text)] whitespace-pre-wrap break-words">
                    {hop.rawRepresentation}
                  </pre>

                  <p className="mt-2 text-[11px] leading-snug text-[var(--bp-text-muted)]">
                    {t(hop.whatHappens, locale)}
                  </p>
                </div>

                {!isLast && (
                  <div className="flex items-center justify-center py-0.5 text-[var(--bp-text-muted)]">
                    <div className="inline-flex items-center gap-1 rounded-full border border-[var(--bp-border)] bg-[var(--bp-surface-alt)] px-2.5 py-0.5 font-mono-tech text-[9px]">
                      <ArrowDown className="h-3 w-3 text-emerald-500" />
                      <span>
                        {locale === "it"
                          ? "Traduzione / Incapsulamento"
                          : "Gateway Translation"}
                      </span>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
