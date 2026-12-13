"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Cpu,
  Microscope,
  Play,
  Radio,
  Building2,
  X,
} from "lucide-react";
import type { Locale } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import BacsHelpLogo from "./BacsHelpLogo";

interface WelcomeModalProps {
  isOpen: boolean;
  locale: Locale;
  onClose: () => void;
  onQuickStart: (protocolId: string) => void;
}

export default function WelcomeModal({
  isOpen,
  locale,
  onClose,
  onQuickStart,
}: WelcomeModalProps) {
  if (!isOpen) return null;

  const tips = [
    {
      icon: Compass,
      title: t(UI_TEXT.welcomeTip1Title, locale),
      desc: t(UI_TEXT.welcomeTip1, locale),
      color: "text-blue-400 bg-blue-500/12 border-blue-500/30",
    },
    {
      icon: Play,
      title: t(UI_TEXT.welcomeTip2Title, locale),
      desc: t(UI_TEXT.welcomeTip2, locale),
      color: "text-emerald-400 bg-emerald-500/12 border-emerald-500/30",
    },
    {
      icon: Microscope,
      title: t(UI_TEXT.welcomeTip3Title, locale),
      desc: t(UI_TEXT.welcomeTip3, locale),
      color: "text-amber-400 bg-amber-500/12 border-amber-500/30",
    },
  ];

  const domains = [
    {
      id: "bacnet-ip",
      icon: Building2,
      label: "Building (BACnet/IP)",
      accent: "hover:border-blue-500 text-blue-500",
    },
    {
      id: "profinet",
      icon: Cpu,
      label: "Industrial (PROFINET)",
      accent: "hover:border-emerald-500 text-emerald-500",
    },
    {
      id: "lorawan",
      icon: Radio,
      label: "IIoT / Wireless (LoRaWAN)",
      accent: "hover:border-purple-500 text-purple-500",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] p-5 sm:p-6 shadow-2xl animate-pop-in my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Brand Row */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--bp-border)] pb-4">
          <BacsHelpLogo
            size="lg"
            subtitle="ENGINEERING PLATFORM · BY GIULIANO MOLON"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--bp-text-muted)] hover:bg-[var(--bp-surface-alt)] hover:text-[var(--bp-text)]"
            aria-label={t(UI_TEXT.close, locale)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hero Copy */}
        <div className="mt-4">
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--bp-text)]">
            {t(UI_TEXT.welcomeTitle, locale)}
          </h2>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--bp-text-muted)]">
            {t(UI_TEXT.welcomeSubtitle, locale)}
          </p>
        </div>

        {/* 3 Step Tips */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {tips.map((tip, i) => {
            const Icon = tip.icon;
            return (
              <div
                key={i}
                className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${tip.color}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-bold text-[var(--bp-text)]">
                    {tip.title}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-[var(--bp-text-muted)]">
                  {tip.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Quick-Start Domain Pills */}
        <div className="mt-4">
          <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[var(--bp-text-muted)] mb-2">
            {t(UI_TEXT.welcomeQuickStart, locale)}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {domains.map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onQuickStart(d.id);
                    onClose();
                  }}
                  className={`flex items-center gap-2 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/70 px-3 py-2 text-left text-xs font-semibold text-[var(--bp-text)] transition-colors ${d.accent}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{d.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* BacsHelp & Giuliano Molon Spotlight Card */}
        <div className="mt-4 rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-600/10 via-transparent to-emerald-500/10 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--bp-emerald)] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {t(UI_TEXT.createdByLabel, locale)} Giuliano Molon
              </div>
              <div className="text-xs font-semibold text-[var(--bp-text)] mt-0.5">
                {t(UI_TEXT.authorRole, locale)}
              </div>
            </div>

            <a
              href="https://www.bacshelp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] px-3 py-1.5 font-mono-tech text-[10.5px] font-bold text-white shadow-sm hover:bg-blue-500 transition-colors"
            >
              www.bacshelp.com
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--bp-text-muted)]">
            {t(UI_TEXT.bacsPlatformDesc, locale)}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
            <a
              href="https://www.bacshelp.com/dashboard.php"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)] hover:border-blue-500"
            >
              {t(UI_TEXT.openBacsCalculators, locale)}
              <ArrowUpRight className="h-3 w-3 text-blue-500" />
            </a>
            <a
              href="https://www.bacshelp.com/about-me.php"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)] hover:border-emerald-500"
            >
              {t(UI_TEXT.aboutFounder, locale)}
              <ArrowUpRight className="h-3 w-3 text-emerald-500" />
            </a>
            <a
              href="https://linkedin.com/in/giulianomolon"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)] hover:border-blue-500"
            >
              LinkedIn
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href="https://www.youtube.com/c/GiulianoMolon"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-1 font-mono-tech text-[10px] text-[var(--bp-text-muted)] hover:text-[var(--bp-text)] hover:border-blue-500"
            >
              YouTube
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
            © 2026 BacsHelp — Giuliano Molon
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/building"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/12 px-3.5 py-2 text-xs font-bold text-[var(--bp-emerald)] hover:bg-emerald-600 hover:text-white transition-colors"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>
                {locale === "it"
                  ? "Edificio Integrato (18/18)"
                  : "Integrated Building (18/18)"}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => {
                onQuickStart("modbus-rtu");
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-500 transition-colors"
            >
              <Play className="h-3.5 w-3.5" />
              {t(UI_TEXT.welcomeStart, locale)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
