"use client";

import React from "react";
import { X } from "lucide-react";
import type { Locale } from "@/types/protocol";

interface ShortcutsModalProps {
  isOpen: boolean;
  locale: Locale;
  onClose: () => void;
}

export default function ShortcutsModal({
  isOpen,
  locale,
  onClose,
}: ShortcutsModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      title: locale === "it" ? "RIPRODUZIONE" : "PLAYBACK",
      items: [
        { k: "Space", d: locale === "it" ? "Play / Pausa simulazione" : "Play / Pause simulation" },
        { k: "← / →", d: locale === "it" ? "Passo precedente / successivo" : "Previous / Next step" },
        { k: "R", d: locale === "it" ? "Reset simulazione" : "Reset simulation" },
      ],
    },
    {
      title: locale === "it" ? "VISTE & NAVIGAZIONE" : "VIEWS & NAVIGATION",
      items: [
        { k: "V", d: locale === "it" ? "Cambia Topologia / Sequenza" : "Switch Topology / Sequence" },
        { k: "C", d: locale === "it" ? "Apri Matrice di Confronto" : "Toggle Compare Matrix" },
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
        className="w-full max-w-lg rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] p-5 shadow-2xl"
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
                    className="flex items-center justify-between rounded bg-[var(--bp-bg)] px-2.5 py-1.5 text-xs"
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
      </div>
    </div>
  );
}
