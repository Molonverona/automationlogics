"use client";

import React from "react";
import { Compass, X } from "lucide-react";
import type { Locale } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";

interface ShortcutsModalProps {
  isOpen: boolean;
  locale: Locale;
  onClose: () => void;
  onOpenWelcome: () => void;
}

export default function ShortcutsModal({
  isOpen,
  locale,
  onClose,
  onOpenWelcome,
}: ShortcutsModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      title: locale === "it" ? "RIPRODUZIONE" : "PLAYBACK",
      items: [
        { k: "Space", d: locale === "it" ? "Play / Pausa simulazione" : "Play / Pause simulation" },
        {
          k: "← / →",
          d:
            locale === "it"
              ? "Passo prec./succ. (o frame nell'ispettore HEX)"
              : "Prev/Next step (or frame inside HEX inspector)",
        },
        { k: "R", d: locale === "it" ? "Reset simulazione" : "Reset simulation" },
      ],
    },
    {
      title: locale === "it" ? "VISTE & NAVIGAZIONE" : "VIEWS & NAVIGATION",
      items: [
        { k: "V", d: locale === "it" ? "Cambia Topologia / Sequenza" : "Switch Topology / Sequence" },
        { k: "C", d: locale === "it" ? "Apri Matrice di Confronto" : "Toggle Compare Matrix" },
        { k: "P", d: locale === "it" ? "Apri Calcolatori Live (CRC, KNX, DALI, LoRa)" : "Open Live Protocol Calculators" },
        { k: "W", d: locale === "it" ? "Apri Wizard di scelta protocollo" : "Open Protocol Selection Wizard" },
        { k: "L", d: locale === "it" ? "Mostra/nascondi sidebar" : "Toggle sidebar" },
        { k: "D", d: locale === "it" ? "Modalità Solo Diagramma" : "Diagram-only mode" },
        { k: "T", d: locale === "it" ? "Tema Scuro / Chiaro" : "Dark / Light theme" },
      ],
    },
    {
      title: locale === "it" ? "RICERCA & ISPETTORE" : "SEARCH & INSPECTOR",
      items: [
        { k: "Ctrl + K", d: locale === "it" ? "Cerca protocolli e passi" : "Search protocols & steps" },
        { k: "Esc", d: locale === "it" ? "Chiudi ispettore o modale" : "Close inspector or modal" },
        { k: "?", d: locale === "it" ? "Apri questa guida" : "Show this shortcuts guide" },
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] p-5 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--bp-border)] pb-3">
          <h2 className="font-mono-tech text-xs font-bold tracking-widest uppercase text-[var(--bp-text)]">
            {locale === "it" ? "SCORCIATOIE DA TASTIERA" : "KEYBOARD SHORTCUTS"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {sections.map((sec) => (
            <div key={sec.title}>
              <div className="font-mono-tech text-[10px] font-semibold tracking-widest text-blue-500 mb-2">
                {sec.title}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {sec.items.map((item) => (
                  <div
                    key={item.k}
                    className="flex items-center justify-between rounded-lg bg-[var(--bp-bg)] px-2.5 py-1.5 text-xs"
                  >
                    <span className="text-[var(--bp-text-muted)]">{item.d}</span>
                    <kbd className="rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--bp-text)]">
                      {item.k}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--bp-border)] pt-3">
          <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
            BacsHelp · Giuliano Molon
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenWelcome();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/10 px-3 py-1.5 font-mono-tech text-[10.5px] font-bold text-blue-500 hover:bg-[#2563eb] hover:text-white transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            {t(UI_TEXT.quickGuide, locale)} & BacsHelp
          </button>
        </div>
      </div>
    </div>
  );
}
