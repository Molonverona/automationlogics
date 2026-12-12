"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Network, ListTree, Play, Pause, SkipForward, RotateCcw } from "lucide-react";
import type { Locale } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import { PROTOCOLS, getProtocolById } from "@/data/protocols";
import TopBar from "./TopBar";
import ProtocolSidebar, { type DomainFilter } from "./ProtocolSidebar";
import IsometricTopology from "./IsometricTopology";
import SequenceDiagram from "./SequenceDiagram";
import FrameInspector from "./FrameInspector";
import DetailsPanel, { type DetailsMode } from "./DetailsPanel";
import PacketFlowTable from "./PacketFlowTable";
import CompareMatrix from "./CompareMatrix";
import SearchModal from "./SearchModal";
import ShortcutsModal from "./ShortcutsModal";

type CanvasView = "topology" | "sequence";

export default function ProtocolExplorer() {
  const [locale, setLocale] = useState<Locale>("it");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(PROTOCOLS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [filter, setFilter] = useState<DomainFilter>("all");
  const [canvasView, setCanvasView] = useState<CanvasView>("topology");
  const [detailsMode, setDetailsMode] = useState<DetailsMode>("step");
  const [inspectedFrameId, setInspectedFrameId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [diagramOnly, setDiagramOnly] = useState<boolean>(false);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [completedStepsByProto, setCompletedStepsByProto] = useState<
    Record<string, number[]>
  >({});
  const [completedProtocols, setCompletedProtocols] = useState<string[]>([]);

  const protocol = useMemo(
    () => getProtocolById(selectedProtocolId),
    [selectedProtocolId],
  );

  const activeStep =
    protocol.steps[activeStepIndex] ?? protocol.steps[0];
  const activeFrame =
    protocol.frames.find((f) => f.id === activeStep.activeFrameId) ??
    protocol.frames[0];
  const inspectedFrame = inspectedFrameId
    ? protocol.frames.find((f) => f.id === inspectedFrameId) ?? null
    : null;

  // Hydrate saved preferences safely after mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("al_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }
      const savedLocale = localStorage.getItem("al_locale");
      if (savedLocale === "it" || savedLocale === "en") {
        setLocale(savedLocale);
      }
      const savedDone = localStorage.getItem("al_completed_protos");
      if (savedDone) {
        const parsed = JSON.parse(savedDone);
        if (Array.isArray(parsed)) setCompletedProtocols(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  // Sync theme attributes to <html> without transition lag
  useEffect(() => {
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
    try {
      localStorage.setItem("al_locale", locale);
    } catch {
      // ignore
    }
  }, [locale]);

  const markStepVisited = useCallback(
    (protoId: string, stepIdx: number, totalSteps: number) => {
      setCompletedStepsByProto((prev) => {
        const existing = prev[protoId] ?? [];
        if (existing.includes(stepIdx)) return prev;
        const next = [...existing, stepIdx];
        if (stepIdx === totalSteps - 1) {
          setCompletedProtocols((cp) => {
            if (cp.includes(protoId)) return cp;
            const updated = [...cp, protoId];
            try {
              localStorage.setItem("al_completed_protos", JSON.stringify(updated));
            } catch {
              // ignore
            }
            return updated;
          });
        }
        return { ...prev, [protoId]: next };
      });
    },
    [],
  );

  const selectProtocol = useCallback((id: string, stepIdx = 0) => {
    setSelectedProtocolId(id);
    setActiveStepIndex(stepIdx);
    setInspectedFrameId(null);
    setSelectedNodeId(null);
    setIsPlaying(false);
    setShowCompare(false);
    setDetailsMode("step");
  }, []);

  const goToStep = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(idx, protocol.steps.length - 1));
      setActiveStepIndex(clamped);
      markStepVisited(protocol.id, clamped, protocol.steps.length);
      if (clamped === protocol.steps.length - 1 && detailsMode === "step") {
        // Keep step view available, or show summary when playback completes
      } else if (detailsMode === "summary") {
        setDetailsMode("step");
      }
    },
    [protocol, markStepVisited, detailsMode],
  );

  const handleNextStep = useCallback(() => {
    if (activeStepIndex < protocol.steps.length - 1) {
      const next = activeStepIndex + 1;
      setActiveStepIndex(next);
      markStepVisited(protocol.id, next, protocol.steps.length);
      if (next === protocol.steps.length - 1) {
        setDetailsMode("summary");
      }
    } else {
      setIsPlaying(false);
      setDetailsMode("summary");
    }
  }, [activeStepIndex, protocol, markStepVisited]);

  const handlePrevStep = useCallback(() => {
    setIsPlaying(false);
    setDetailsMode("step");
    setActiveStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setActiveStepIndex(0);
    setInspectedFrameId(null);
    setSelectedNodeId(null);
    setDetailsMode("step");
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (activeStepIndex >= protocol.steps.length - 1) {
      setActiveStepIndex(0);
      setDetailsMode("step");
    } else {
      markStepVisited(protocol.id, activeStepIndex, protocol.steps.length);
      setDetailsMode("step");
    }
    setIsPlaying(true);
  }, [isPlaying, activeStepIndex, protocol, markStepVisited]);

  // Auto-advance playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(2400 / speed);
    const timer = setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev >= protocol.steps.length - 1) {
          setIsPlaying(false);
          setDetailsMode("summary");
          return prev;
        }
        const next = prev + 1;
        markStepVisited(protocol.id, next, protocol.steps.length);
        if (next === protocol.steps.length - 1) {
          setIsPlaying(false);
          setDetailsMode("summary");
        }
        return next;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [isPlaying, speed, protocol, markStepVisited]);

  const handleSelectFrame = useCallback(
    (frameId: string, openInspector = false) => {
      const stepIdx = protocol.steps.findIndex(
        (s) => s.activeFrameId === frameId,
      );
      if (stepIdx >= 0) {
        setActiveStepIndex(stepIdx);
        markStepVisited(protocol.id, stepIdx, protocol.steps.length);
      }
      if (openInspector) {
        setInspectedFrameId(frameId);
      }
    },
    [protocol, markStepVisited],
  );

  const handleNextProtocol = useCallback(() => {
    const idx = PROTOCOLS.findIndex((p) => p.id === protocol.id);
    const nextProto = PROTOCOLS[(idx + 1) % PROTOCOLS.length];
    selectProtocol(nextProto.id, 0);
  }, [protocol.id, selectProtocol]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (isInput) return;

      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
        else if (shortcutsOpen) setShortcutsOpen(false);
        else if (inspectedFrameId) setInspectedFrameId(null);
        else if (showCompare) setShowCompare(false);
        return;
      }

      if (searchOpen || shortcutsOpen) return;

      switch (e.key) {
        case "/":
          e.preventDefault();
          setSearchOpen(true);
          break;
        case "?":
          e.preventDefault();
          setShortcutsOpen(true);
          break;
        case " ":
          e.preventDefault();
          handleTogglePlay();
          break;
        case "ArrowRight":
          e.preventDefault();
          handleNextStep();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handlePrevStep();
          break;
        case "v":
        case "V":
          setCanvasView((v) => (v === "topology" ? "sequence" : "topology"));
          break;
        case "d":
        case "D":
          setDiagramOnly((d) => !d);
          break;
        case "l":
        case "L":
          setShowSidebar((s) => !s);
          break;
        case "c":
        case "C":
          setShowCompare((c) => !c);
          break;
        case "t":
        case "T":
          setTheme((th) => (th === "dark" ? "light" : "dark"));
          break;
        case "r":
        case "R":
          handleReset();
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    searchOpen,
    shortcutsOpen,
    inspectedFrameId,
    showCompare,
    handleTogglePlay,
    handleNextStep,
    handlePrevStep,
    handleReset,
  ]);

  const isAtEnd = activeStepIndex >= protocol.steps.length - 1;

  return (
    <div className="flex h-screen flex-col bg-[var(--bp-bg)] text-[var(--bp-text)] overflow-hidden">
      <TopBar
        protocol={protocol}
        locale={locale}
        theme={theme}
        showSidebar={showSidebar}
        diagramOnly={diagramOnly}
        showCompare={showCompare}
        onToggleLocale={() => setLocale((l) => (l === "it" ? "en" : "it"))}
        onToggleTheme={() => setTheme((th) => (th === "dark" ? "light" : "dark"))}
        onToggleSidebar={() => setShowSidebar((s) => !s)}
        onToggleMobileDrawer={() => setMobileDrawerOpen((o) => !o)}
        onToggleDiagramOnly={() => setDiagramOnly((d) => !d)}
        onToggleCompare={() => setShowCompare((c) => !c)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      {/* Main Content Area */}
      {showCompare ? (
        <main className="flex-1 overflow-hidden">
          <CompareMatrix
            protocols={PROTOCOLS}
            locale={locale}
            onSelectProtocol={(id) => selectProtocol(id, 0)}
            onClose={() => setShowCompare(false)}
          />
        </main>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {showSidebar && !diagramOnly && (
            <ProtocolSidebar
              protocols={PROTOCOLS}
              selectedProtocolId={protocol.id}
              activeStepIndex={activeStepIndex}
              completedStepsByProto={completedStepsByProto}
              completedProtocols={completedProtocols}
              filter={filter}
              locale={locale}
              isMobileOpen={mobileDrawerOpen}
              onSelectFilter={setFilter}
              onSelectProtocol={(id) => selectProtocol(id, 0)}
              onSelectStep={(idx) => {
                setIsPlaying(false);
                setDetailsMode("step");
                goToStep(idx);
              }}
              onCloseMobile={() => setMobileDrawerOpen(false)}
            />
          )}

          {/* Center + Bottom + Right Workspace */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex flex-1 overflow-hidden">
              {/* Center Diagram Canvas */}
              <div className="relative flex-1 overflow-hidden">
                {/* Floating Canvas View Switcher */}
                <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                  <div className="flex items-center rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/95 p-0.5 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setCanvasView("topology")}
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                        canvasView === "topology"
                          ? "bg-blue-600 text-white"
                          : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                      }`}
                    >
                      <Network className="h-3 w-3" />
                      {t(UI_TEXT.viewTopology, locale)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvasView("sequence")}
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                        canvasView === "sequence"
                          ? "bg-blue-600 text-white"
                          : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                      }`}
                    >
                      <ListTree className="h-3 w-3" />
                      {t(UI_TEXT.viewSequence, locale)}
                    </button>
                  </div>

                  <span className="hidden sm:inline-flex items-center rounded border border-[var(--bp-border)] bg-[var(--bp-surface)]/90 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)]">
                    {protocol.name}
                  </span>
                </div>

                {canvasView === "topology" ? (
                  <IsometricTopology
                    protocol={protocol}
                    activeStep={activeStep}
                    activeFrame={activeFrame}
                    selectedNodeId={selectedNodeId}
                    locale={locale}
                    onSelectNode={setSelectedNodeId}
                    onInspectFrame={(fid) => setInspectedFrameId(fid)}
                  />
                ) : (
                  <SequenceDiagram
                    protocol={protocol}
                    activeFrameId={activeFrame.id}
                    locale={locale}
                    onSelectFrame={handleSelectFrame}
                  />
                )}

                {/* Floating Compact Transport Bar in Diagram-Only Mode */}
                {diagramOnly && !inspectedFrame && (
                  <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/95 p-1.5 shadow-xl">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex h-7 items-center gap-1 rounded bg-blue-600 px-2.5 font-mono-tech text-[10px] font-bold text-white"
                    >
                      {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlaying
                        ? t(UI_TEXT.pause, locale)
                        : isAtEnd
                        ? t(UI_TEXT.replay, locale)
                        : t(UI_TEXT.play, locale)}
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex h-7 items-center gap-1 rounded border border-[var(--bp-border)] px-2 font-mono-tech text-[10px] text-[var(--bp-text)]"
                    >
                      <SkipForward className="h-3 w-3" />
                      {activeStepIndex + 1}/{protocol.steps.length}
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--bp-border)] text-[var(--bp-text-muted)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Inline Frame / Byte Inspector Overlay */}
                {inspectedFrame && (
                  <FrameInspector
                    frame={inspectedFrame}
                    totalFrames={protocol.frames.length}
                    locale={locale}
                    onPrevFrame={() => {
                      const i = protocol.frames.findIndex(
                        (f) => f.id === inspectedFrame.id,
                      );
                      if (i > 0) setInspectedFrameId(protocol.frames[i - 1].id);
                    }}
                    onNextFrame={() => {
                      const i = protocol.frames.findIndex(
                        (f) => f.id === inspectedFrame.id,
                      );
                      if (i < protocol.frames.length - 1) {
                        setInspectedFrameId(protocol.frames[i + 1].id);
                      }
                    }}
                    onClose={() => setInspectedFrameId(null)}
                  />
                )}
              </div>

              {/* Right Details Panel */}
              {!diagramOnly && (
                <div className="hidden md:block w-[320px] xl:w-[355px] shrink-0 overflow-hidden">
                  <DetailsPanel
                    protocol={protocol}
                    activeStep={activeStep}
                    activeStepIndex={activeStepIndex}
                    activeFrame={activeFrame}
                    mode={detailsMode}
                    locale={locale}
                    onChangeMode={setDetailsMode}
                    onInspectFrame={(fid) => setInspectedFrameId(fid)}
                    onOpenCompare={() => setShowCompare(true)}
                    onNextProtocol={handleNextProtocol}
                  />
                </div>
              )}
            </div>

            {/* Bottom Wireshark-style Packet Flow Table */}
            {!diagramOnly && (
              <PacketFlowTable
                protocol={protocol}
                activeFrameId={activeFrame.id}
                selectedNodeId={selectedNodeId}
                isPlaying={isPlaying}
                isAtEnd={isAtEnd}
                speed={speed}
                locale={locale}
                onChangeSpeed={setSpeed}
                onTogglePlay={handleTogglePlay}
                onPrevStep={handlePrevStep}
                onNextStep={handleNextStep}
                onReset={handleReset}
                onSelectFrame={handleSelectFrame}
              />
            )}
          </div>
        </div>
      )}

      <SearchModal
        isOpen={searchOpen}
        protocols={PROTOCOLS}
        locale={locale}
        onClose={() => setSearchOpen(false)}
        onSelectResult={(id, stepIdx) => selectProtocol(id, stepIdx ?? 0)}
      />

      <ShortcutsModal
        isOpen={shortcutsOpen}
        locale={locale}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}
