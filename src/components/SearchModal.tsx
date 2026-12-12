"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, ArrowRight, X } from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { DOMAIN_LABELS, UI_TEXT, t } from "@/data/i18n";
import { SEMANTIC_COLOR_STYLES } from "@/data/protocols";

interface SearchModalProps {
  isOpen: boolean;
  protocols: ProtocolDefinition[];
  locale: Locale;
  onClose: () => void;
  onSelectResult: (protocolId: string, stepIndex?: number) => void;
}

interface SearchHit {
  key: string;
  protocol: ProtocolDefinition;
  stepIndex?: number;
  title: string;
  subtitle: string;
}

export default function SearchModal({
  isOpen,
  protocols,
  locale,
  onClose,
  onSelectResult,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return protocols.map((p) => ({
        key: p.id,
        protocol: p,
        title: p.name,
        subtitle: `${t(p.tagline, locale)} · ${p.specs.portOrEtherType}`,
      }));
    }

    const hits: SearchHit[] = [];
    for (const p of protocols) {
      const protoHaystack = [
        p.name,
        p.tagline[locale],
        p.summary[locale],
        p.specs.portOrEtherType,
        p.specs.medium[locale],
        p.specs.standard,
      ]
        .join(" ")
        .toLowerCase();

      if (protoHaystack.includes(q)) {
        hits.push({
          key: p.id,
          protocol: p,
          title: p.name,
          subtitle: `${t(p.tagline, locale)} · ${p.specs.portOrEtherType}`,
        });
      }

      p.steps.forEach((s, idx) => {
        const stepHaystack = `${s.title[locale]} ${s.subtitle[locale]} ${s.explanation[locale]}`.toLowerCase();
        if (stepHaystack.includes(q)) {
          hits.push({
            key: `${p.id}-${s.id}`,
            protocol: p,
            stepIndex: idx,
            title: `${p.shortName} → ${t(s.title, locale)}`,
            subtitle: t(s.subtitle, locale),
          });
        }
      });
    }
    return hits.slice(0, 24);
  }, [protocols, query, locale]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (e.key === "Enter" && results[selectedIdx]) {
      const hit = results[selectedIdx];
      onSelectResult(hit.protocol.id, hit.stepIndex);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 pt-16 px-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--bp-border)] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-blue-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            placeholder={t(UI_TEXT.searchPlaceholder, locale)}
            className="flex-1 bg-transparent text-sm text-[var(--bp-text)] placeholder:text-[var(--bp-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--bp-text-muted)]">
              {locale === "it" ? "Nessun risultato trovato." : "No matching results."}
            </div>
          ) : (
            results.map((hit, idx) => {
              const active = idx === selectedIdx;
              const style = SEMANTIC_COLOR_STYLES[hit.protocol.accent];
              return (
                <button
                  key={hit.key}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    onSelectResult(hit.protocol.id, hit.stepIndex);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2 text-left transition-colors ${
                    active ? "bg-blue-600/15 border border-blue-500/40" : "border border-transparent"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--bp-text)] truncate">
                        {hit.title}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono-tech text-[9px] uppercase border ${style.bgClass} ${style.borderClass} ${style.textClass}`}
                      >
                        {t(DOMAIN_LABELS[hit.protocol.primaryDomain], locale)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--bp-text-muted)] truncate">
                      {hit.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--bp-text-muted)]" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
