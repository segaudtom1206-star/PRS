import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Moon,
  Pause,
  Play,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GUIDED_SCENARIOS, SchematicLayerId } from './engine/prsTypes';
import { usePrsSimulation } from './hooks/usePrsSimulation';
import { AppView, TopBar } from './components/TopBar';
import { TcoPanel } from './components/TcoPanel';
import { TrackViewport } from './components/TrackViewport';
import { RelaySchematicView } from './components/RelaySchematicView';
import { RelayInspector } from './components/RelayInspector';
import { RelayTableView } from './components/RelayTableView';
import { GuidedScenarios } from './components/GuidedScenarios';
import { PrsGuideView } from './components/PrsGuideView';

export function App() {
  const controller = usePrsSimulation();
  const {
    state: prsState,
    events,
    paused,
    simSpeed,
    soundEnabled,
    setPaused,
    setSimSpeed,
    setSoundEnabled,
    stepOnce,
    reset,
    clearEvents,
    pressTco,
    releaseTco,
    pulseTco,
    toggleFc1,
    toggleTrack,
    pressPedal,
    releasePedal,
    launchTrain,
    stopTrain,
  } = controller;

  const [activeView, setActiveView] = useState<AppView>('poste');
  const [activeLayer, setActiveLayer] = useState<SchematicLayerId>('commande');
  const [selectedRelay, setSelectedRelay] = useState<string | null>('eit1');
  const [highlightCurrent, setHighlightCurrent] = useState<boolean>(true);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [isSchematicFullscreen, setIsSchematicFullscreen] = useState<boolean>(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Global dispatcher keyboard shortcuts (1, 2, 3, T, Space, F, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape' && isSchematicFullscreen) {
        e.preventDefault();
        setIsSchematicFullscreen(false);
        return;
      }
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setActiveView('poste');
        setIsSchematicFullscreen((prev) => !prev);
        return;
      }
      if (e.key === ' ') {
        // Avoid double-toggling if a button currently has focus
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if (e.key === '1') {
        pulseTco('ab');
      } else if (e.key === '2') {
        pulseTco('ac');
      } else if (e.key === '3') {
        pulseTco('abp');
      } else if (e.key.toLowerCase() === 't') {
        if (prsState.train.active) stopTrain();
        else launchTrain();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSchematicFullscreen, prsState.train.active, pulseTco, launchTrain, stopTrain, setPaused]);

  const activeScenario = activeScenarioId
    ? GUIDED_SCENARIOS.find((sc) => sc.id === activeScenarioId) ?? null
    : null;

  const currentStepIndex = activeScenario
    ? activeScenario.steps.findIndex((step) => !step.check(prsState))
    : -1;
  const scenarioCompleted = activeScenario !== null && currentStepIndex === -1;
  const currentStep =
    activeScenario && currentStepIndex >= 0
      ? activeScenario.steps[currentStepIndex]
      : null;

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F5F2F8] dark:bg-[#0D0B16] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Ambient SNCF Réseau Wallpaper Layer for authentic Apple Liquid Glass translucency */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-28 dark:opacity-22 scale-105 blur-3xl"
        style={{
          backgroundImage: 'url("/assets/aistudio/13_SNCF_Reseau-Fond_Teams_28e7cee1.png")',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-white/75 via-white/60 to-[#FDF2F8]/65 dark:from-[#0C0A15]/88 dark:via-[#120D1E]/82 dark:to-[#19101C]/86"
      />

      {/* Foreground App Shell */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Strict 3-Zone Liquid Glass Top Bar */}
        <TopBar activeView={activeView} onSelectView={setActiveView} onReset={reset} />

        {/* Secondary Workspace Control Bar (Liquid Glass) */}
        <div className="border-b border-slate-200/70 dark:border-white/10 bg-white/45 dark:bg-black/25 backdrop-blur-xl">
          <div className="max-w-[1480px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                Poste à Relais à Transit Souple
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Temps : {prsState.simTime.toFixed(1)} s
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Itinéraire :{' '}
                <strong className="text-[#9B2C4F] dark:text-[#F7B500]">
                  {prsState.ritab
                    ? prsState.tpab
                      ? 'AB (Tracé Permanent)'
                      : 'AB (DA)'
                    : prsState.ritac
                      ? 'AC (Déviée)'
                      : prsState.citab
                        ? 'Commande AB…'
                        : prsState.citac
                          ? 'Commande AC…'
                          : 'Aucun'}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Pause / Resume */}
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className={`liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap ${
                  paused
                    ? 'bg-[#F7B500] text-slate-950 border-[#F7B500]'
                    : 'bg-white/70 dark:bg-white/[0.06] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE]'
                }`}
              >
                {paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                {paused ? 'Reprendre' : 'Pause'}
              </button>

              {/* Step Forward */}
              <button
                type="button"
                onClick={stepOnce}
                disabled={!paused}
                title="Avancer de 0,25 s (disponible en Pause)"
                className="liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-300/80 dark:border-white/12 bg-white/70 dark:bg-white/[0.06] text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Pas à pas
              </button>

              {/* Apple Segmented Speed Control */}
              <div className="liquid-segment flex items-center p-0.5 rounded-xl">
                {([1, 2, 4] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSimSpeed(spd)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      simSpeed === spd
                        ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-[#F7B500] shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              {/* Audio Toggle */}
              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                title="Activer ou couper les sons des relais et sonneries"
                className={`liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer whitespace-nowrap ${
                  soundEnabled
                    ? 'bg-[#9B6BAE]/20 border-[#9B6BAE] text-[#6B21A8] dark:text-[#E9D5FF]'
                    : 'bg-white/70 dark:bg-white/[0.06] border-slate-300/80 dark:border-white/12 text-slate-600 dark:text-slate-300'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {soundEnabled ? 'Son actif' : 'Muet'}
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                title="Basculer thème Sombre / Clair"
                className="liquid-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-300/80 dark:border-white/12 bg-white/70 dark:bg-white/[0.06] text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE] cursor-pointer whitespace-nowrap"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-[#F7B500]" /> : <Moon className="w-3.5 h-3.5 text-[#9B6BAE]" />}
                {darkMode ? 'Clair' : 'Sombre'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Container */}
        <main className="flex-1 max-w-[1480px] w-full mx-auto px-6 py-5 space-y-5">
          {/* Active Guided Scenario Banner */}
          {activeScenario && activeView === 'poste' && (
            <div className="liquid-glass-strong rounded-2xl p-4 ring-1 ring-[#F7B500]/50 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex items-center gap-2 text-xs font-mono text-[#9B2C4F] dark:text-[#F7B500]">
                  <span>Scénario actif</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeScenario.title}</span>
                </div>
                {scenarioCompleted ? (
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Exercice terminé avec succès ! Vous maîtrisez cette séquence PRS.
                  </div>
                ) : currentStep ? (
                  <>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Étape {currentStepIndex + 1}/{activeScenario.steps.length} : {currentStep.instruction}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {currentStep.explanation}
                    </p>
                  </>
                ) : null}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {currentStep && currentStep.recommendedLayer !== activeLayer && (
                  <button
                    type="button"
                    onClick={() => setActiveLayer(currentStep.recommendedLayer)}
                    className="liquid-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F7B500] text-slate-950 hover:opacity-95 cursor-pointer"
                  >
                    Schéma recommandé
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveScenarioId(null)}
                  aria-label="Fermer le scénario guidé"
                  className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* VIEW 1: POSTE & SCHÉMAS */}
          {activeView === 'poste' && (
            <div className="space-y-5">
              {/* Top Row: TCO Desk (5 cols) + Interactive Track Stage (7 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-5 flex flex-col">
                  <TcoPanel
                    state={prsState}
                    onButtonPress={pressTco}
                    onButtonRelease={releaseTco}
                    onToggleFc1={toggleFc1}
                    onSelectRelay={setSelectedRelay}
                  />
                </div>
                <div className="lg:col-span-7 flex flex-col">
                  <TrackViewport
                    state={prsState}
                    onToggleTrack={toggleTrack}
                    onPedalPress={pressPedal}
                    onPedalRelease={releasePedal}
                    onLaunchTrain={launchTrain}
                    onStopTrain={stopTrain}
                  />
                </div>
              </div>

              {/* Bottom Row: Interactive SVG Relay Schematics (8 cols) + Inspector & Chronogram (4 cols) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-8">
                  <RelaySchematicView
                    controller={controller}
                    activeLayer={activeLayer}
                    onSelectLayer={setActiveLayer}
                    highlightCurrent={highlightCurrent}
                    onToggleHighlight={setHighlightCurrent}
                    onSelectRelay={setSelectedRelay}
                    selectedRelay={selectedRelay}
                    isFullscreen={isSchematicFullscreen}
                    onSetFullscreen={setIsSchematicFullscreen}
                  />
                </div>
                <div className="xl:col-span-4">
                  <RelayInspector
                    state={prsState}
                    selectedRelay={selectedRelay}
                    onSelectRelay={(k) => setSelectedRelay(k)}
                    onJumpToLayer={(layer) => setActiveLayer(layer)}
                    events={events}
                    onClearEvents={clearEvents}
                  />
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: TABLE DES RELAIS */}
          {activeView === 'relais' && (
            <RelayTableView
              state={prsState}
              onInspectInSchematic={(relayKey, layer) => {
                setSelectedRelay(relayKey);
                setActiveLayer(layer);
                setActiveView('poste');
              }}
            />
          )}

          {/* VIEW 3: SCÉNARIOS GUIDÉS */}
          {activeView === 'scenarios' && (
            <GuidedScenarios
              state={prsState}
              activeScenarioId={activeScenarioId}
              onStartScenario={(id, layer) => {
                reset();
                setActiveScenarioId(id);
                setActiveLayer(layer);
                setActiveView('poste');
              }}
              onStopScenario={() => setActiveScenarioId(null)}
            />
          )}

          {/* VIEW 4: PRINCIPES PRS */}
          {activeView === 'guide' && (
            <PrsGuideView
              onOpenLayer={(layer) => {
                setActiveLayer(layer);
                setActiveView('poste');
              }}
            />
          )}
        </main>

        {/* Quiet Liquid Glass Footer */}
        <footer className="border-t border-slate-200/70 dark:border-white/10 py-4 px-6 text-xs text-slate-600 dark:text-slate-400">
          <div className="max-w-[1480px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              Simulateur pédagogique PRS — d’après la logique originale V.1.04 (2001–2003) de Jean-Michel Wolff
            </span>
            <span>
              Bifurcation A → B / C · Signaux SNCF · Relais à Transit Souple
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
