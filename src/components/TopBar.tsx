"use client";

import React from "react";
import {
  Search,
  PanelLeft,
  Maximize2,
  GitCompare,
  Keyboard,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import type { Locale, ProtocolDefinition } from "@/types/protocol";
import { PYRAMID_LABELS, UI_TEXT, t } from "@/data/i18n";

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
  onOpenSearch: () => void;
  onOpenShortcuts: () => void;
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
  onOpenSearch,
  onOpenShortcuts,
}: TopBarProps) {
  const osiNums = [1, 2, 3, 4, 5, 6, 7];

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bp-border)] bg-[var(--bp-surface)] px-3 py-2">
      {/* Left: Brand + Mobile Menu */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded border border-[var(--bp-border)] text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
          aria-label="Open protocols menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          {/* Isometric Cube Logo */}
          <svg
            viewBox="0 0 32 32"
            className="h-8 w-8 shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z"
              className="fill-blue-500/15 stroke-blue-500 dark:stroke-blue-400"
              strokeWidth="1.6"
            />
            <path
              d="M4 9.5L16 16L28 9.5"
              className="stroke-blue-500 dark:stroke-blue-400"
              strokeWidth="1.4"
            />
            <path
              d="M16 16V29"
              className="stroke-cyan-500 dark:stroke-cyan-400"
              strokeWidth="1.4"
            />
            <circle cx="16" cy="16" r="2.2" className="fill-emerald-400" />
          </svg>

          <div className="leading-tight">
            <div className="font-mono-tech text-xs font-bold tracking-wider text-[var(--bp-text)] sm:text-sm">
              {t(UI_TEXT.brandTitle, locale)}
            </div>
            <div className="hidden sm:block font-mono-tech text-[10px] tracking-widest text-[var(--bp-text-muted)]">
              {t(UI_TEXT.brandSubtitle, locale)}
            </div>
          </div>
        </div>

        {/* OSI Layer Indicator (1-7) */}
        <div className="hidden xl:flex items-center gap-2 ml-3 pl-3 border-l border-[var(--bp-border)]">
          <div className="leading-none">
            <div className="font-mono-tech text-[9px] tracking-widest text-[var(--bp-text-muted)] uppercase">
              {t(UI_TEXT.osiLayer, locale)}
            </div>
            <div className="font-mono-tech text-[10px] font-medium text-blue-600 dark:text-blue-400 mt-0.5 max-w-[180px] truncate">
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
                      ? "bg-blue-600 border-blue-500 text-white dark:bg-blue-500 dark:border-blue-400"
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
        <div className="hidden 2xl:flex items-center gap-1.5 ml-2 pl-3 border-l border-[var(--bp-border)]">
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

      {/* Right Controls */}
      <div className="flex items-center gap-1.5">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2.5 py-1.5 text-xs text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{t(UI_TEXT.searchButton, locale)}</span>
          <kbd className="hidden sm:inline rounded border border-[var(--bp-border)] bg-[var(--bp-surface)] px-1.5 py-0.5 font-mono-tech text-[10px]">
            Ctrl K
          </kbd>
        </button>

        {/* View Controls Group */}
        <div className="flex items-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] p-0.5">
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
                ? "bg-blue-600 text-white"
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
                ? "bg-blue-600 text-white"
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
            onClick={onOpenShortcuts}
            title={t(UI_TEXT.shortcuts, locale)}
            className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded text-[var(--bp-text-muted)] hover:text-[var(--bp-text)] transition-colors"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Language Toggle */}
        <button
          type="button"
          onClick={onToggleLocale}
          className="h-8 rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2 font-mono-tech text-[11px] font-semibold text-[var(--bp-text)] hover:border-[var(--bp-accent)] transition-colors"
          aria-label="Switch language"
        >
          {locale === "it" ? "IT" : "EN"}
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={t(UI_TEXT.themeToggle, locale)}
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-[var(--bp-accent)] hover:text-[var(--bp-text)] transition-colors"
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
