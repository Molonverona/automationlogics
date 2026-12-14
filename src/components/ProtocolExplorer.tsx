"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Layers,
  ListTree,
  Network,
  Table2,
} from "lucide-react";
import type { Locale } from "@/types/protocol";
import { UI_TEXT, t } from "@/data/i18n";
import { PROTOCOLS, getProtocolById } from "@/data/protocols";
import { useMediaQuery } from "@/hooks/useMediaQuery";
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
import StepCaption from "./StepCaption";
import WelcomeModal from "./WelcomeModal";
import ProtocolPlaygroundModal from "./ProtocolPlaygroundModal";
import ProtocolWizardModal from "./ProtocolWizardModal";

type CanvasView = "topology" | "sequence";
type MobileTab = "explain" | "packets" | "specs";

export default function ProtocolExplorer() {
  const isDesktop = useMediaQuery("(min-width: 768px)", true);
  const mountedRef = useRef(false);

  const [locale, setLocale] = useState<Locale>("it");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(
    PROTOCOLS[0].id,
  );
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [filter, setFilter] = useState<DomainFilter>("all");
  const [canvasView, setCanvasView] = useState<CanvasView>("topology");
  const [detailsMode, setDetailsMode] = useState<DetailsMode>("step");
  const [mobileTab, setMobileTab] = useState<MobileTab>("explain");
  const [inspectedFrameId, setInspectedFrameId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [diagramOnly, setDiagramOnly] = useState<boolean>(false);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [comparePinnedIds, setComparePinnedIds] = useState<string[] | undefined>(
    undefined,
  );
  const [playgroundOpen, setPlaygroundOpen] = useState<boolean>(false);
  const [wizardOpen, setWizardOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(false);

  const [dockHeight, setDockHeight] = useState<number>(215);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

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

  const activeStep = protocol.steps[activeStepIndex] ?? protocol.steps[0];
  const activeFrame =
    protocol.frames.find((f) => f.id === activeStep.activeFrameId) ??
    protocol.frames[0];
  const inspectedFrame = inspectedFrameId
    ? protocol.frames.find((f) => f.id === inspectedFrameId) ?? null
    : null;

  // Hydrate saved preferences + deep link (?p=...&s=...) after mount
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

      const savedDone = localStorage.getItem("al_completed_protos");
      if (savedDone) {
        const parsed = JSON.parse(savedDone);
        if (Array.isArray(parsed)) setCompletedProtocols(parsed);
      }

      const savedDockH = Number(localStorage.getItem("al_dock_h"));
      if (Number.isFinite(savedDockH) && savedDockH >= 130 && savedDockH <= 480) {
        setDockHeight(savedDockH);
      }

      const params = new URLSearchParams(window.location.search);
      const paramProto = params.get("p");
      const paramStep = Number(params.get("s"));
      const matchedProto = paramProto
        ? PROTOCOLS.find((p) => p.id === paramProto)
        : undefined;

      if (matchedProto) {
        setSelectedProtocolId(matchedProto.id);
        if (Number.isFinite(paramStep) && paramStep >= 1) {
          const clamped = Math.min(
            matchedProto.steps.length - 1,
            Math.max(0, Math.floor(paramStep) - 1),
          );
          setActiveStepIndex(clamped);
        }
      } else if (!localStorage.getItem("al_welcome_v1")) {
        setWelcomeOpen(true);
      }
    } catch {
      // Ignore storage / URL read errors
    } finally {
      mountedRef.current = true;
    }
  }, []);

  // Sync theme attributes to <html> without transition lag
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

  // Sync deep-link query params (?p=<id>&s=<1..N>) cleanly
  useEffect(() => {
    if (!mountedRef.current) return;
    try {
      const url = `?p=${encodeURIComponent(protocol.id)}&s=${activeStepIndex + 1}`;
      window.history.replaceState(null, "", url);
    } catch {
      // ignore
    }
  }, [protocol.id, activeStepIndex]);

  // Pure step-progress tracking (no nested setState inside state updaters)
  useEffect(() => {
    setCompletedStepsByProto((prev) => {
      const existing = prev[protocol.id] ?? [];
      if (existing.includes(activeStepIndex)) return prev;
      return { ...prev, [protocol.id]: [...existing, activeStepIndex] };
    });

    if (activeStepIndex === protocol.steps.length - 1) {
      setCompletedProtocols((prev) => {
        if (prev.includes(protocol.id)) return prev;
        const updated = [...prev, protocol.id];
        try {
          localStorage.setItem("al_completed_protos", JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
    }
  }, [protocol.id, protocol.steps.length, activeStepIndex]);

  const handleCloseWelcome = useCallback(() => {
    setWelcomeOpen(false);
    try {
      localStorage.setItem("al_welcome_v1", "1");
    } catch {
      // ignore
    }
  }, []);

  const handleResizeDock = useCallback((nextH: number) => {
    setDockHeight(nextH);
    try {
      localStorage.setItem("al_dock_h", String(Math.round(nextH)));
    } catch {
      // ignore
    }
  }, []);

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
      if (detailsMode === "summary" && clamped < protocol.steps.length - 1) {
        setDetailsMode("step");
      }
    },
    [protocol.steps.length, detailsMode],
  );

  const handleNextStep = useCallback(() => {
    if (activeStepIndex < protocol.steps.length - 1) {
      const next = activeStepIndex + 1;
      setActiveStepIndex(next);
      if (next === protocol.steps.length - 1) {
        setIsPlaying(false);
        setDetailsMode("summary");
      }
    } else {
      setIsPlaying(false);
      setDetailsMode("summary");
    }
  }, [activeStepIndex, protocol.steps.length]);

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
    }
    setDetailsMode("step");
    setIsPlaying(true);
  }, [isPlaying, activeStepIndex, protocol.steps.length]);

  // Clean timeout-based playback step progression
  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round(2400 / speed);
    const id = setTimeout(() => {
      handleNextStep();
    }, ms);
    return () => clearTimeout(id);
  }, [isPlaying, speed, activeStepIndex, handleNextStep]);

  const handleSelectFrame = useCallback(
    (frameId: string, openInspector = false) => {
      const stepIdx = protocol.steps.findIndex(
        (s) => s.activeFrameId === frameId,
      );
      if (stepIdx >= 0) {
        setActiveStepIndex(stepIdx);
      }
      if (openInspector) {
        setInspectedFrameId(frameId);
      }
    },
    [protocol.steps],
  );

  const handlePrevInspectedFrame = useCallback(() => {
    if (!inspectedFrame) return;
    const i = protocol.frames.findIndex((f) => f.id === inspectedFrame.id);
    if (i > 0) setInspectedFrameId(protocol.frames[i - 1].id);
  }, [inspectedFrame, protocol.frames]);

  const handleNextInspectedFrame = useCallback(() => {
    if (!inspectedFrame) return;
    const i = protocol.frames.findIndex((f) => f.id === inspectedFrame.id);
    if (i < protocol.frames.length - 1) {
      setInspectedFrameId(protocol.frames[i + 1].id);
    }
  }, [inspectedFrame, protocol.frames]);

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
        else if (playgroundOpen) setPlaygroundOpen(false);
        else if (wizardOpen) setWizardOpen(false);
        else if (welcomeOpen) handleCloseWelcome();
        else if (inspectedFrameId) setInspectedFrameId(null);
        else if (showCompare) setShowCompare(false);
        return;
      }

      if (
        searchOpen ||
        shortcutsOpen ||
        welcomeOpen ||
        playgroundOpen ||
        wizardOpen
      )
        return;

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
          if (inspectedFrame) handleNextInspectedFrame();
          else handleNextStep();
          break;
        case "ArrowLeft":
          e.preventDefault();
          if (inspectedFrame) handlePrevInspectedFrame();
          else handlePrevStep();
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
        case "p":
        case "P":
          setPlaygroundOpen(true);
          break;
        case "w":
        case "W":
          setWizardOpen(true);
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
    welcomeOpen,
    playgroundOpen,
    wizardOpen,
    inspectedFrameId,
    inspectedFrame,
    showCompare,
    handleCloseWelcome,
    handleTogglePlay,
    handleNextStep,
    handlePrevStep,
    handleNextInspectedFrame,
    handlePrevInspectedFrame,
    handleReset,
  ]);

  const isAtEnd = activeStepIndex >= protocol.steps.length - 1;
  const visitedForCurrent = completedStepsByProto[protocol.id] ?? [0];

  const diagramPane = (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {/* Floating Canvas View Switcher */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/95 p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setCanvasView("topology")}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-tech text-[10px] font-bold transition-colors ${
                canvasView === "topology"
                  ? "bg-[#2563eb] text-white"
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
                  ? "bg-[#2563eb] text-white"
                  : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
              }`}
            >
              <ListTree className="h-3 w-3" />
              {t(UI_TEXT.viewSequence, locale)}
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/90 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[var(--bp-text)]">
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

        {/* Inline Frame / Byte Inspector Overlay */}
        {inspectedFrame && (
          <FrameInspector
            frame={inspectedFrame}
            totalFrames={protocol.frames.length}
            locale={locale}
            onPrevFrame={handlePrevInspectedFrame}
            onNextFrame={handleNextInspectedFrame}
            onClose={() => setInspectedFrameId(null)}
          />
        )}
      </div>

      {/* Non-overlapping Narrative & Step Timeline Bar */}
      {!inspectedFrame && (
        <StepCaption
          protocol={protocol}
          activeStepIndex={activeStepIndex}
          visitedSteps={visitedForCurrent}
          accent={activeFrame.color}
          isPlaying={isPlaying}
          isAtEnd={isAtEnd}
          locale={locale}
          onGoToStep={(idx) => {
            setIsPlaying(false);
            goToStep(idx);
          }}
          onPrev={handlePrevStep}
          onNext={handleNextStep}
          onTogglePlay={handleTogglePlay}
        />
      )}
    </div>
  );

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
        onOpenPlayground={() => setPlaygroundOpen(true)}
        onOpenWizard={() => setWizardOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenAbout={() => setWelcomeOpen(true)}
      />

      {showCompare ? (
        <main className="flex-1 overflow-hidden">
          <CompareMatrix
            protocols={PROTOCOLS}
            selectedProtocolId={protocol.id}
            initialPinnedIds={comparePinnedIds}
            locale={locale}
            onSelectProtocol={(id) => selectProtocol(id, 0)}
            onOpenWizard={() => setWizardOpen(true)}
            onClose={() => setShowCompare(false)}
          />
        </main>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {((showSidebar && !diagramOnly) || mobileDrawerOpen) && (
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
              onOpenAbout={() => {
                setMobileDrawerOpen(false);
                setWelcomeOpen(true);
              }}
            />
          )}

          {isDesktop ? (
            /* ---------- DESKTOP 3-REGION WORKSPACE ---------- */
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="flex flex-1 min-h-0 overflow-hidden">
                <div className="flex-1 min-w-0 overflow-hidden">
                  {diagramPane}
                </div>

                {!diagramOnly && (
                  <div className="w-[325px] xl:w-[365px] shrink-0 overflow-hidden">
                    <DetailsPanel
                      protocol={protocol}
                      activeStep={activeStep}
                      activeStepIndex={activeStepIndex}
                      activeFrame={activeFrame}
                      mode={detailsMode}
                      locale={locale}
                      onChangeMode={setDetailsMode}
                      onInspectFrame={(fid) => setInspectedFrameId(fid)}
                      onOpenPlayground={() => setPlaygroundOpen(true)}
                      onOpenCompare={() => setShowCompare(true)}
                      onNextProtocol={handleNextProtocol}
                    />
                  </div>
                )}
              </div>

              {!diagramOnly && (
                <PacketFlowTable
                  protocol={protocol}
                  activeFrameId={activeFrame.id}
                  selectedNodeId={selectedNodeId}
                  isPlaying={isPlaying}
                  isAtEnd={isAtEnd}
                  speed={speed}
                  locale={locale}
                  height={dockHeight}
                  collapsed={dockCollapsed}
                  onResizeHeight={handleResizeDock}
                  onToggleCollapse={() => setDockCollapsed((c) => !c)}
                  onChangeSpeed={setSpeed}
                  onTogglePlay={handleTogglePlay}
                  onPrevStep={handlePrevStep}
                  onNextStep={handleNextStep}
                  onReset={handleReset}
                  onSelectFrame={handleSelectFrame}
                />
              )}
            </div>
          ) : (
            /* ---------- MOBILE RESPONSIVE WORKSPACE ---------- */
            <div className="flex flex-1 flex-col overflow-hidden">
              <div
                className={
                  diagramOnly
                    ? "flex-1 overflow-hidden"
                    : "h-[48vh] min-h-[255px] shrink-0 overflow-hidden"
                }
              >
                {diagramPane}
              </div>

              {!diagramOnly && (
                <div className="flex flex-1 flex-col overflow-hidden border-t border-[var(--bp-border)]">
                  {/* Mobile Tab Switcher */}
                  <div className="grid grid-cols-3 border-b border-[var(--bp-border)] bg-[var(--bp-surface-alt)]/70 p-1 gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMobileTab("explain")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono-tech text-[10px] font-bold transition-colors ${
                        mobileTab === "explain"
                          ? "bg-[#2563eb] text-white"
                          : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                      }`}
                    >
                      <BookOpen className="h-3 w-3" />
                      {t(UI_TEXT.tabExplain, locale)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileTab("packets")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono-tech text-[10px] font-bold transition-colors ${
                        mobileTab === "packets"
                          ? "bg-[#2563eb] text-white"
                          : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                      }`}
                    >
                      <Table2 className="h-3 w-3" />
                      {t(UI_TEXT.tabPackets, locale)} ({protocol.frames.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileTab("specs")}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 font-mono-tech text-[10px] font-bold transition-colors ${
                        mobileTab === "specs"
                          ? "bg-[#2563eb] text-white"
                          : "text-[var(--bp-text-muted)] hover:text-[var(--bp-text)]"
                      }`}
                    >
                      <Layers className="h-3 w-3" />
                      {t(UI_TEXT.tabSpecs, locale)}
                    </button>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    {mobileTab === "packets" ? (
                      <PacketFlowTable
                        protocol={protocol}
                        activeFrameId={activeFrame.id}
                        selectedNodeId={selectedNodeId}
                        isPlaying={isPlaying}
                        isAtEnd={isAtEnd}
                        speed={speed}
                        locale={locale}
                        compact
                        onChangeSpeed={setSpeed}
                        onTogglePlay={handleTogglePlay}
                        onPrevStep={handlePrevStep}
                        onNextStep={handleNextStep}
                        onReset={handleReset}
                        onSelectFrame={handleSelectFrame}
                      />
                    ) : (
                      <DetailsPanel
                        protocol={protocol}
                        activeStep={activeStep}
                        activeStepIndex={activeStepIndex}
                        activeFrame={activeFrame}
                        mode={
                          mobileTab === "specs"
                            ? "overview"
                            : detailsMode === "summary"
                            ? "summary"
                            : "step"
                        }
                        locale={locale}
                        hideModeSwitch
                        onChangeMode={setDetailsMode}
                        onInspectFrame={(fid) => setInspectedFrameId(fid)}
                        onOpenPlayground={() => setPlaygroundOpen(true)}
                        onOpenCompare={() => setShowCompare(true)}
                        onNextProtocol={handleNextProtocol}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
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
        onOpenWelcome={() => setWelcomeOpen(true)}
      />

      <WelcomeModal
        isOpen={welcomeOpen}
        locale={locale}
        onClose={handleCloseWelcome}
        onQuickStart={(id) => selectProtocol(id, 0)}
      />

      <ProtocolPlaygroundModal
        isOpen={playgroundOpen}
        initialProtocolId={protocol.id}
        locale={locale}
        onClose={() => setPlaygroundOpen(false)}
        onSelectProtocol={(id) => selectProtocol(id, 0)}
      />

      <ProtocolWizardModal
        isOpen={wizardOpen}
        protocols={PROTOCOLS}
        locale={locale}
        onClose={() => setWizardOpen(false)}
        onSelectProtocol={(id) => selectProtocol(id, 0)}
        onCompareTop3={(ids) => {
          setComparePinnedIds(ids);
          setShowCompare(true);
        }}
      />
    </div>
  );
}
