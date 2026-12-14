"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Calculator,
  Compass,
  GitCompare,
  Keyboard,
  Maximize2,
  Menu,
  Moon,
  PanelLeft,
  Search,
  Sun,
  UserCheck,
} from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { PYRAMID_LABELS, UI_TEXT, t } from "@/data/i18n";
import BacsHelpLogo from "./BacsHelpLogo";

interface TopBarProps {
  protocol: ProtocolDefinition;
  locale: Locale;
  theme: "dark" | "light";
  showSidebar: boolean;
  diagramOnly: boolean;
  showCompare: boolean;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onToggleMobileDrawer: () => void;
  onToggleDiagramOnly: () => void;
  onToggleCompare: () => void;
  onOpenPlayground: () => void;
  onOpenWizard: () => void;
  onOpenSearch: () => void;
  onOpenShortcuts: () => void;
  onOpenAbout: () => void;
}

export default function TopBar({
  protocol,
  locale,
  theme,
  showSidebar,
  diagramOnly,
  showCompare,
  onToggleLocale,
  onToggleTheme,
  onToggleSidebar,
  onToggleMobileDrawer,
  onToggleDiagramOnly,
  onToggleCompare,
  onOpenPlayground,
  onOpenWizard,
  onOpenSearch,
  onOpenShortcuts,
  onOpenAbout,
}: TopBarProps) {
  const osiNums = [1, 2, 3, 4, 5, 6, 7];

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bp-border)] bg-[var(--bp-surface)] px-3 py-2">
      {/* Left: Mobile Menu + BacsHelp Brand + OSI */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className="inline-flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--bp-border)] text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
          aria-label="Open protocols menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="text-left group focus:outline-none"
          title="BacsHelp Engineering Platform — Giuliano Molon"
        >
          <BacsHelpLogo
            size="md"
            subtitle={
              locale === "it"
                ? "PROTOCOL EXPLORER · GIULIANO MOLON"
                : "PROTOCOL EXPLORER · BY GIULIANO MOLON"
            }
          />
        </button>

        {/* Mobile active protocol pill */}
        <span className="inline-flex sm:hidden items-center rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)] truncate max-w-[130px]">
          {protocol.shortName}
        </span>

        {/* OSI Layer Indicator (1-7) */}
        <div className="hidden xl:flex items-center gap-2 ml-2 pl-3 border-l border-[var(--bp-border)]">
          <div className="leading-none">
            <div className="font-mono-tech text-[9px] tracking-widest text-[var(--bp-text-muted)] uppercase">
              {t(UI_TEXT.osiLayer, locale)}
            </div>
            <div className="font-mono-tech text-[10px] font-medium text-blue-600 dark:text-blue-400 mt-0.5 max-w-[175px] truncate">
              {t(protocol.specs.osiLabel, locale)}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {osiNums.map((layer) => {
              const active = protocol.specs.osiLayers.includes(layer);
              return (
                <span
                  key={layer}
                  className={`font-mono-tech flex h-6 w-5 items-center justify-center rounded text-[11px] font-semibold border transition-colors ${
                    active
                      ? "bg-[#2563eb] border-blue-500 text-white"
                      : "border-[var(--bp-border)] text-[var(--bp-text-muted)] opacity-55"
                  }`}
                >
                  {layer}
                </span>
              );
            })}
          </div>
        </div>

        {/* Automation Pyramid Badge */}
        <div className="hidden 2xl:flex items-center gap-1.5 ml-1 pl-3 border-l border-[var(--bp-border)]">
          <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[var(--bp-text-muted)]">
            {t(UI_TEXT.pyramidLevel, locale)}:
          </span>
          {protocol.specs.pyramidLevels.map((lvl) => (
            <span
              key={lvl}
              className="rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--bp-text)]"
            >
              {t(PYRAMID_LABELS[lvl], locale)}
            </span>
          ))}
        </div>
      </div>

      {/* Right Controls + Giuliano Molon + BacsHelp.com */}
      <div className="flex items-center gap-1.5">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2.5 py-1.5 text-xs text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
          aria-label={t(UI_TEXT.searchButton, locale)}
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{t(UI_TEXT.searchButton, locale)}</span>
          <kbd className="hidden sm:inline rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-1.5 py-0.5 font-mono-tech text-[10px]">
            Ctrl K
          </kbd>
        </button>

        {/* View Controls Group */}
        <div className="flex items-center rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] p-0.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            title={t(UI_TEXT.showList, locale)}
            className={`hidden lg:inline-flex h-7 w-7 items-center justify-center rounded text-xs transition-colors ${
              showSidebar && !diagramOnly
                ? "bg-blue-600/15 text-blue-600 dark:text-blue-400"
                : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleDiagramOnly}
            title={t(UI_TEXT.diagramOnly, locale)}
            className={`inline-flex h-7 w-7 items-center justify-center rounded text-xs transition-colors ${
              diagramOnly
                ? "bg-[#2563eb] text-white"
                : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleCompare}
            title={t(UI_TEXT.compareMatrix, locale)}
            className={`inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium transition-colors ${
              showCompare
                ? "bg-[#2563eb] text-white"
                : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline font-mono-tech text-[10px]">
              {locale === "it" ? "CONFRONTA" : "COMPARE"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenPlayground}
            title={t(UI_TEXT.playgroundButton, locale)}
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[var(--bp-text-muted)] hover:text-blue-500 transition-colors"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span className="hidden lg:inline font-mono-tech text-[10px]">
              {locale === "it" ? "CALCOLATORI" : "CALCULATORS"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWizard}
            title={t(UI_TEXT.wizardButton, locale)}
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-[var(--bp-text-muted)] hover:text-emerald-500 transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden lg:inline font-mono-tech text-[10px]">
              WIZARD
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            title={t(UI_TEXT.shortcuts, locale)}
            className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded text-[var(--bp-text-muted)] hover:text-[var(--bp-text)] transition-colors"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Smart Campus / Integrated Building Simulator Link */}
        <Link
          href="/building"
          title={
            locale === "it"
              ? "Simulatore Edificio Integrato (tutti i 18 protocolli)"
              : "Integrated Building Simulator (all 18 protocols)"
          }
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/12 px-2.5 font-mono-tech text-[10px] font-bold text-[var(--bp-emerald)] hover:bg-emerald-600 hover:text-white transition-colors"
        >
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">
            {locale === "it" ? "EDIFICIO INTEGRATO" : "SMART BUILDING"}
          </span>
        </Link>

        {/* Author Credit Pill (Giuliano Molon) + Direct BacsHelp Link */}
        <button
          type="button"
          onClick={onOpenAbout}
          title="Giuliano Molon — Founder BacsHelp"
          className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2.5 text-xs text-[var(--bp-text)] hover:border-emerald-500/60 transition-colors"
        >
          <UserCheck className="h-3.5 w-3.5 text-[var(--bp-emerald)]" />
          <span className="font-mono-tech text-[10px] font-semibold">
            Giuliano Molon
          </span>
        </button>

        <a
          href="https://www.bacshelp.com"
          target="_blank"
          rel="noopener noreferrer"
          title="www.bacshelp.com — Piattaforma BacsHelp"
          className="hidden xl:inline-flex h-8 items-center gap-1 rounded-lg border border-blue-500/35 bg-blue-600/10 px-2.5 font-mono-tech text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:bg-[#2563eb] hover:text-white transition-colors"
        >
          <span>bacshelp.com</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>

        {/* Language Toggle */}
        <button
          type="button"
          onClick={onToggleLocale}
          className="h-8 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2 font-mono-tech text-[11px] font-semibold text-[var(--bp-text)] hover:border-[var(--bp-accent)] transition-colors"
          aria-label="Switch language"
        >
          {locale === "it" ? "IT" : "EN"}
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={t(UI_TEXT.themeToggle, locale)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-blue-700" />
          )}
        </button>
      </div>
    </header>
  );
}
