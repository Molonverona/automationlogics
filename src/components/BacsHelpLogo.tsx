"use client";

import React from "react";

interface BacsHelpLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  subtitle?: string;
}

/**
 * Official BacsHelp (www.bacshelp.com) logo mark & wordmark:
 * Royal Blue (#2563eb) rounded square with extrabold Space Grotesk "B"
 * paired with two-tone BACS + emerald HELP wordmark.
 */
export default function BacsHelpLogo({
  size = "md",
  showSubtitle = true,
  subtitle = "AUTOMATION LOGICS",
}: BacsHelpLogoProps) {
  const badgeClasses =
    size === "lg"
      ? "h-10 w-10 rounded-xl text-lg"
      : size === "sm"
      ? "h-7 w-7 rounded-lg text-sm"
      : "h-8 w-8 rounded-xl text-base";

  const titleClasses =
    size === "lg"
      ? "text-lg"
      : size === "sm"
      ? "text-xs"
      : "text-sm sm:text-[15px]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${badgeClasses} font-display shrink-0 bg-[#2563eb] text-white flex items-center justify-center font-extrabold shadow-md shadow-blue-600/30 relative`}
      >
        B
        <span
          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[var(--bp-surface)]"
          aria-hidden="true"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${titleClasses} font-extrabold tracking-tight text-[var(--bp-text)]`}
        >
          BACS
          <span className="text-[var(--bp-emerald)]">HELP</span>
          <span className="hidden sm:inline font-mono-tech text-[11px] font-semibold text-[var(--bp-text-muted)] ml-1.5">
            / AutomationLogics
          </span>
        </span>
        {showSubtitle && (
          <span
            className={`${
              size === "lg" ? "block" : "hidden sm:block"
            } font-mono-tech text-[9.5px] uppercase tracking-[0.18em] text-[var(--bp-text-muted)] mt-1 truncate`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
