"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Layers,
  Link2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import type { Locale } from "@/types/protocol";
import {
  CAMPUS_LINKS,
  CAMPUS_NODES,
  INTEGRATION_STAGES,
  TRANSLATION_CHAINS,
} from "@/data/building-campus";
import { PROTOCOLS } from "@/data/protocols";
import { t } from "@/data/i18n";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import BacsHelpLogo from "@/components/BacsHelpLogo";
import BuildingCrossSection from "./BuildingCrossSection";
import BacsSynopticView from "./BacsSynopticView";
import TranslationInspector from "./TranslationInspector";

type DiagramMode = "building" | "synoptic";
type InspectorTab = "translation" | "node";

export default function BuildingSimulator() {
  const isDesktop = useMediaQuery("(min-width: 768px)", true);
  const mountedRef = useRef(false);

  const [locale, setLocale] = useState<Locale>("it");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [stageNum, setStageNum] = useState<number>(1);
  const [diagramMode, setDiagramMode] = useState<DiagramMode>("building");
  const [rightTab, setRightTab] = useState<InspectorTab>("translation");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("knx-room");
  const [selectedChainId, setSelectedChainId] = useState<string>("chain-office");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const stage = useMemo(
    () =>
      INTEGRATION_STAGES.find((s) => s.stage === stageNum) ??
      INTEGRATION_STAGES[0],
    [stageNum],
  );

  const selectedNode = useMemo(
    () =>
      CAMPUS_NODES.find((n) => n.id === selectedNodeId) ?? CAMPUS_NODES[0],
    [selectedNodeId],
  );

  // Count distinct protocols unlocked up to current stage (out of all 18!)
  const activeProtocolIds = useMemo(() => {
    const set = new Set<string>();
    for (const node of CAMPUS_NODES) {
      if (node.unlockedAtStage <= stageNum) {
        node.southboundProtocols.forEach((p) => set.add(p));
        node.northboundProtocols.forEach((p) => set.add(p));
      }
    }
    return set;
  }, [stageNum]);

  // Hydrate theme, locale, and URL params (?stage=7&view=synoptic)
  useEffect(() => {
    try {
      const domTheme = document.documentElement.getAttribute("data-theme");
      if (domTheme === "light" || domTheme === "dark") {
        setTheme(domTheme);
      } else {
        const savedTheme = localStorage.getItem("al_theme");
        if (savedTheme === "light" || savedTheme === "dark") {
          setTheme(savedTheme);
        }
      }

      const savedLocale = localStorage.getItem("al_locale");
      if (savedLocale === "it" || savedLocale === "en") {
        setLocale(savedLocale);
      }

      const params = new URLSearchParams(window.location.search);
      const qStage = Number(params.get("stage"));
      const qView = params.get("view");
      if (Number.isFinite(qStage) && qStage >= 1 && qStage <= 7) {
        const st = Math.floor(qStage);
        setStageNum(st);
        const stDef = INTEGRATION_STAGES[st - 1];
        if (stDef) {
          setSelectedChainId(stDef.recommendedChainId);
          if (stDef.highlightNodeIds[0]) {
            setSelectedNodeId(stDef.highlightNodeIds[0]);
          }
        }
      }
      if (qView === "synoptic" || qView === "building") {
        setDiagramMode(qView);
      }
    } catch {
      // ignore
    } finally {
      mountedRef.current = true;
    }
  }, []);

  // Instant zero-lag theme sync
  useEffect(() => {
    if (!mountedRef.current) return;
    const root = document.documentElement;
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    void root.offsetHeight;
    const rafId = requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
    try {
      localStorage.setItem("al_theme", theme);
    } catch {
      // ignore
    }
    return () => {
      cancelAnimationFrame(rafId);
      root.classList.remove("theme-switching");
    };
  }, [theme]);

  useEffect(() => {
    if (!mountedRef.current) return;
    try {
      localStorage.setItem("al_locale", locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    if (!mountedRef.current) return;
    try {
      window.history.replaceState(
        null,
        "",
        `/building?stage=${stageNum}&view=${diagramMode}`,
      );
    } catch {
      // ignore
    }
  }, [stageNum, diagramMode]);

  useEffect(() => {
    if (!copiedLink) return;
    const id = setTimeout(() => setCopiedLink(false), 1600);
    return () => clearTimeout(id);
  }, [copiedLink]);

  const goToStage = useCallback((nextStage: number) => {
    const clamped = Math.max(1, Math.min(7, nextStage));
    setStageNum(clamped);
    const stDef = INTEGRATION_STAGES[clamped - 1];
    if (stDef) {
      setSelectedChainId(stDef.recommendedChainId);
      const focusNode =
        clamped === 7 ? "bms-scada" : stDef.highlightNodeIds[0];
      if (focusNode) setSelectedNodeId(focusNode);
    }
  }, []);

  const handleNext = useCallback(() => {
    if (stageNum < 7) {
      const next = stageNum + 1;
      goToStage(next);
      if (next === 7) setIsPlaying(false);
    } else {
      setIsPlaying(false);
    }
  }, [stageNum, goToStage]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    goToStage(stageNum - 1);
  }, [stageNum, goToStage]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stageNum >= 7) {
      goToStage(1);
    }
    setIsPlaying(true);
  }, [isPlaying, stageNum, goToStage]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      handleNext();
    }, 2800);
    return () => clearTimeout(timer);
  }, [isPlaying, stageNum, handleNext]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      ) {
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key >= "1" && e.key <= "7") {
        setIsPlaying(false);
        goToStage(Number(e.key));
      } else if (e.key === "v" || e.key === "V") {
        setDiagramMode((m) => (m === "building" ? "synoptic" : "building"));
      } else if (e.key === "t" || e.key === "T") {
        setTheme((th) => (th === "dark" ? "light" : "dark"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleTogglePlay, handleNext, handlePrev, goToStage]);

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
    } catch {
      // ignore
    }
  };

  const isFullSystem = stageNum === 7;

  const nodeAndStageDetails = (
    <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 animate-fade-in">
      {/* Live Smart Campus KPIs */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-2.5">
          <div className="font-mono-tech text-[9px] uppercase text-[var(--bp-text-muted)]">
            {locale === "it" ? "Protocolli Attivi" : "Active Protocols"}
          </div>
          <div className="mt-0.5 font-display text-base font-bold text-[var(--bp-text)]">
            {activeProtocolIds.size}
            <span className="text-xs text-[var(--bp-text-muted)]">
              /{PROTOCOLS.length}
            </span>
          </div>
        </div>

        <div
          className={`rounded-xl border p-2.5 ${
            stage.isoClass === "A"
              ? "border-emerald-500/50 bg-emerald-500/12"
              : "border-[var(--bp-border)] bg-[var(--bp-bg)]/60"
          }`}
        >
          <div className="font-mono-tech text-[9px] uppercase text-[var(--bp-text-muted)]">
            UNI EN ISO 52120-1
          </div>
          <div
            className={`mt-0.5 font-display text-base font-bold ${
              stage.isoClass === "A"
                ? "text-emerald-500"
                : "text-[var(--bp-text)]"
            }`}
          >
            {locale === "it" ? "Classe " : "Class "}
            {stage.isoClass}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-2.5">
          <div className="font-mono-tech text-[9px] uppercase text-[var(--bp-text-muted)]">
            {locale === "it" ? "Punti Integrati" : "Integrated Points"}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-bold text-[var(--bp-text)]">
            {stage.integratedPoints.toLocaleString("it-IT")} I/O
          </div>
        </div>

        <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-bg)]/60 p-2.5">
          <div className="font-mono-tech text-[9px] uppercase text-[var(--bp-text-muted)]">
            {locale === "it" ? "Carico / FV" : "Campus Load / PV"}
          </div>
          <div className="mt-0.5 font-mono-tech text-sm font-bold text-[var(--bp-text)]">
            {stage.campusPowerKw} kW · {stage.pvSelfConsumptionPct}% FV
          </div>
        </div>
      </div>

      {/* Stage Narrative */}
      <div className="rounded-xl border border-blue-500/30 bg-blue-500/8 p-3">
        <div className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-blue-500">
          {stage.code}
        </div>
        <h3 className="font-display mt-0.5 text-sm font-bold text-[var(--bp-text)]">
          {t(stage.title, locale)}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--bp-text)]/90">
          {t(stage.narrative, locale)}
        </p>
      </div>

      {/* Selected Hardware / Controller Node Card */}
      <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg)]/60 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-amber-500">
            {locale === "it" ? "NODO SELEZIONATO" : "SELECTED NODE"}
          </span>
          <span className="font-mono-tech text-[10px] text-[var(--bp-text-muted)]">
            {selectedNode.pointsCount} pt · Tier L{selectedNode.tier}
          </span>
        </div>

        <div>
          <div className="font-display text-sm font-bold text-[var(--bp-text)]">
            {t(selectedNode.label, locale)}
          </div>
          <div className="font-mono-tech text-[10.5px] text-[var(--bp-text-muted)]">
            {t(selectedNode.sublabel, locale)}
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--bp-text-muted)]">
            {t(selectedNode.description, locale)}
          </p>
        </div>

        {/* Southbound -> Northbound Protocol Chips */}
        <div className="space-y-1.5 pt-1 border-t border-[var(--bp-border)]">
          <div className="font-mono-tech text-[9.5px] uppercase text-[var(--bp-text-muted)]">
            {locale === "it"
              ? "Protocolli gestiti (clicca per ispettore byte)"
              : "Handled protocols (click for byte inspector)"}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from(
              new Set([
                ...selectedNode.southboundProtocols,
                ...selectedNode.northboundProtocols,
              ]),
            ).map((pid) => {
              const pObj = PROTOCOLS.find((x) => x.id === pid);
              return (
                <Link
                  key={pid}
                  href={`/?p=${encodeURIComponent(pid)}`}
                  className="inline-flex items-center gap-1 rounded-md border border-blue-500/40 bg-blue-600/12 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-blue-500 hover:bg-[#2563eb] hover:text-white transition-colors"
                >
                  <span>{pObj?.shortName ?? pid}</span>
                  <ArrowUpRight className="h-2.5 w-2.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* BacsHelp & Giuliano Molon ISO 52120 CTA */}
      <div className="rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)]/70 p-3 text-[11px]">
        <div className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-[var(--bp-emerald)]">
          BacsHelp Engineering · Giuliano Molon
        </div>
        <p className="mt-1 text-[11px] text-[var(--bp-text-muted)] leading-snug">
          {locale === "it"
            ? "Vuoi dimensionare punti I/O e simulare la Classe BACS ISO 52120 su un edificio reale?"
            : "Want to size I/O points and simulate ISO 52120 BACS classes on a real building?"}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <a
            href="https://www.bacshelp.com/simulator-iso52120.php"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-[#2563eb] px-2.5 py-1 font-mono-tech text-[10px] font-bold text-white hover:bg-blue-500"
          >
            <span>Simulatore ISO 52120</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
          <a
            href="https://www.bacshelp.com/dashboard.php"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-semibold text-blue-500 hover:underline"
          >
            <span>25+ Calcolatori</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );

  const diagramCanvasAndStepper = (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {/* Top-Left View Switcher (Spaccato Edificio vs Sinottico BACS) */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/95 p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setDiagramMode("building")}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                diagramMode === "building"
                  ? "bg-[#2563eb] text-white"
                  : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
              }`}
            >
              <Building2 className="h-3 w-3" />
              <span>
                {locale === "it" ? "SPACCATO EDIFICIO" : "BUILDING VIEW"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDiagramMode("synoptic")}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                diagramMode === "synoptic"
                  ? "bg-[#2563eb] text-white"
                  : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>
                {locale === "it" ? "SINOTTICO BACS" : "BACS SYNOPTIC"}
              </span>
            </button>
          </div>

          {isFullSystem && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-emerald-500">
              <Sparkles className="h-3 w-3" />
              {locale === "it"
                ? "18/18 PROTOCOLLI · CLASSE A ISO 52120"
                : "18/18 PROTOCOLS · ISO 52120 CLASS A"}
            </span>
          )}
        </div>

        {diagramMode === "building" ? (
          <BuildingCrossSection
            nodes={CAMPUS_NODES}
            links={CAMPUS_LINKS}
            stage={stage}
            selectedNodeId={selectedNodeId}
            locale={locale}
            onSelectNode={(id) => {
              setSelectedNodeId(id);
            }}
            onSelectChain={(cid) => {
              setSelectedChainId(cid);
            }}
          />
        ) : (
          <BacsSynopticView
            nodes={CAMPUS_NODES}
            links={CAMPUS_LINKS}
            stage={stage}
            selectedNodeId={selectedNodeId}
            locale={locale}
            onSelectNode={(id) => {
              setSelectedNodeId(id);
            }}
            onSelectChain={(cid) => {
              setSelectedChainId(cid);
            }}
          />
        )}
      </div>

      {/* Bottom Progressive 7-Stage Stepper Bar */}
      <div className="shrink-0 border-t border-[var(--bp-border)] bg-[var(--bp-surface)]/95 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span
              className={`shrink-0 rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white ${
                isFullSystem ? "bg-emerald-600" : "bg-[#2563eb]"
              }`}
            >
              {stageNum}/7
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[var(--bp-text)] truncate">
                {t(stage.title, locale)}
              </div>
              <div className="hidden sm:block font-mono-tech text-[10.5px] text-[var(--bp-text-muted)] truncate">
                {t(stage.subtitle, locale)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isFullSystem && (
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  goToStage(7);
                }}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-emerald-500/45 bg-emerald-500/12 px-2.5 font-mono-tech text-[10px] font-bold text-emerald-500 hover:bg-emerald-600 hover:text-white transition-colors"
              >
                <Sparkles className="h-3 w-3" />
                <span>
                  {locale === "it" ? "Sistema Completo (7/7)" : "Full System (7/7)"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={copyShareUrl}
              className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono-tech text-[10px] transition-colors ${
                copiedLink
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-500"
                  : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-blue-500 hover:text-[var(--bp-text)]"
              }`}
            >
              {copiedLink ? (
                <Check className="h-3 w-3" />
              ) : (
                <Link2 className="h-3 w-3" />
              )}
              <span className="hidden md:inline">
                {copiedLink
                  ? locale === "it"
                    ? "Copiato!"
                    : "Copied!"
                  : "Link"}
              </span>
            </button>
          </div>
        </div>

        {/* 7 Numbered Stage Pills + Play / Prev / Next */}
        <div className="mt-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={stageNum <= 1}
            aria-label="Previous stage"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="grid flex-1 grid-cols-7 gap-1">
            {INTEGRATION_STAGES.map((s) => {
              const active = s.stage === stageNum;
              const unlocked = s.stage < stageNum;
              return (
                <button
                  key={s.stage}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    goToStage(s.stage);
                  }}
                  title={`${s.stage}. ${t(s.title, locale)}`}
                  className={`flex h-7 items-center justify-center gap-1 rounded-md border font-mono-tech text-[10px] font-bold transition-colors ${
                    active
                      ? s.stage === 7
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "bg-[#2563eb] border-blue-500 text-white"
                      : unlocked
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-500"
                      : "border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text-muted)] hover:border-blue-500"
                  }`}
                >
                  <span>{s.stage === 7 ? "7 ★" : `F${s.stage}`}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-[#2563eb] px-3 font-mono-tech text-[10px] font-bold text-white hover:bg-blue-500 transition-colors"
          >
            {isPlaying ? (
              <Pause className="h-3 w-3" />
            ) : stageNum >= 7 ? (
              <RotateCcw className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">
              {isPlaying
                ? locale === "it"
                  ? "PAUSA"
                  : "PAUSE"
                : stageNum >= 7
                ? locale === "it"
                  ? "RIPETI"
                  : "REPLAY"
                : "PLAY"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={stageNum >= 7}
            aria-label="Next stage"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] text-[var(--bp-text)] hover:border-blue-500 disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  const rightInspectorPane = (
    <aside className="flex h-full flex-col border-l border-[var(--bp-border)] bg-[var(--bp-surface)] overflow-hidden">
      <div className="grid grid-cols-2 gap-1 border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/60 p-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setRightTab("translation")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono-tech text-[10px] font-bold transition-colors ${
            rightTab === "translation"
              ? "bg-[#2563eb] text-white"
              : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
          }`}
        >
          <GitBranch className="h-3.5 w-3.5" />
          <span>
            {locale === "it" ? "TRADUZIONE GATEWAY" : "GATEWAY TRANSLATION"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setRightTab("node")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono-tech text-[10px] font-bold transition-colors ${
            rightTab === "node"
              ? "bg-[#2563eb] text-white"
              : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>
            {locale === "it" ? "FASE, KPI & NODO" : "STAGE, KPI & NODE"}
          </span>
        </button>
      </div>

      {rightTab === "translation" ? (
        <TranslationInspector
          chains={TRANSLATION_CHAINS}
          selectedChainId={selectedChainId}
          currentStage={stageNum}
          locale={locale}
          onSelectChain={setSelectedChainId}
        />
      ) : (
        nodeAndStageDetails
      )}
    </aside>
  );

  return (
    <div className="flex h-screen flex-col bg-[var(--bp-bg)] text-[var(--bp-text)] overflow-hidden">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bp-border)] bg-[var(--bp-surface)] px-3 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-bg)] px-2.5 font-mono-tech text-[10.5px] font-semibold text-[var(--bp-text)] hover:border-blue-500 transition-colors shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-blue-500" />
            <span>
              {locale === "it" ? "18 Protocolli" : "18 Protocols"}
            </span>
          </Link>

          <BacsHelpLogo
            size="md"
            subtitle={
              locale === "it"
                ? "SMART CAMPUS INTEGRATO · GIULIANO MOLON"
                : "INTEGRATED SMART CAMPUS · GIULIANO MOLON"
            }
          />

          {/* Live Header KPI Badges on Desktop */}
          <div className="hidden xl:flex items-center gap-2 ml-2 pl-3 border-l border-[var(--bp-border)] font-mono-tech text-[10px]">
            <span className="rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] px-2 py-0.5">
              {locale === "it" ? "Protocolli:" : "Protocols:"}{" "}
              <strong className="text-blue-500">
                {activeProtocolIds.size}/18
              </strong>
            </span>
            <span
              className={`rounded border px-2 py-0.5 font-bold ${
                stage.isoClass === "A"
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-500"
                  : "border-[var(--bp-border-strong)] bg-[var(--bp-surface-alt)] text-[var(--bp-text)]"
              }`}
            >
              ISO 52120: {stage.isoClass}
            </span>
            <span className="rounded border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2 py-0.5 text-[var(--bp-text-muted)]">
              {stage.integratedPoints} I/O · {stage.campusPowerKw} kW
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <a
            href="https://www.bacshelp.com/about-me.php"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2.5 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)] hover:border-emerald-500/60 transition-colors"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Giuliano Molon</span>
          </a>

          <a
            href="https://www.bacshelp.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex h-8 items-center gap-1 rounded-lg border border-blue-500/35 bg-blue-600/10 px-2.5 font-mono-tech text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:bg-[#2563eb] hover:text-white transition-colors"
          >
            <span>bacshelp.com</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <button
            type="button"
            onClick={() => setLocale((l) => (l === "it" ? "en" : "it"))}
            className="h-8 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-bg)] px-2 font-mono-tech text-[11px] font-semibold text-[var(--bp-text)] hover:border-[var(--bp-accent)] transition-colors"
          >
            {locale === "it" ? "IT" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setTheme((th) => (th === "dark" ? "light" : "dark"))}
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

      {/* Main Split Body */}
      {isDesktop ? (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="flex-1 min-w-0 overflow-hidden">
            {diagramCanvasAndStepper}
          </div>
          <div className="w-[375px] xl:w-[420px] shrink-0 overflow-hidden">
            {rightInspectorPane}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-[50vh] min-h-[265px] shrink-0 overflow-hidden">
            {diagramCanvasAndStepper}
          </div>
          <div className="flex-1 overflow-hidden border-t border-[var(--bp-border)]">
            {rightInspectorPane}
          </div>
        </div>
      )}
    </div>
  );
}
