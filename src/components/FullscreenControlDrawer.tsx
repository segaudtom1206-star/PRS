import React from 'react';
import { Volume2, X } from 'lucide-react';
import { BreakpointsState } from '../engine/prsTypes';
import { PrsController, TcoButtonKey } from '../hooks/usePrsSimulation';

interface FullscreenControlDrawerProps {
  controller: PrsController;
  onClose: () => void;
}

const BREAKPOINT_LIST: { key: keyof BreakpointsState; label: string }[] = [
  { key: 'citCtp', label: 'CIT / CTP' },
  { key: 'cag', label: 'CAG' },
  { key: 'eitO', label: 'EIT "O"' },
  { key: 'rit', label: 'RIT' },
  { key: 'eitF', label: 'EIT "F"' },
];

export const FullscreenControlDrawer: React.FC<FullscreenControlDrawerProps> = ({
  controller,
  onClose,
}) => {
  const {
    state,
    pressTco,
    releaseTco,
    toggleFc1,
    toggleTrack,
    pressPedal,
    releasePedal,
    toggleBreakpoint,
    toggleExKpg,
  } = controller;

  const { tco, signalC1 } = state;

  const bindMomentary = (btn: TcoButtonKey) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      pressTco(btn);
    },
    onPointerUp: () => releaseTco(btn),
    onPointerCancel: () => releaseTco(btn),
  });

  // Live timer readouts
  const agTravelRem = state.cag3
    ? Math.max(0, 4 - (state.simTime - state.auxkagd))
    : Math.max(0, 4 - (state.simTime - state.auxkagg));
  const atrRem = state.atr5 ? Math.max(0, 10 - (state.simTime - state.auxatr)) : 0;
  const pdRem = !state.pd1 ? Math.max(0, 5 - (state.simTime - state.auxpd)) : 0;
  const approachReadyToDestroy = !state.zap1 && state.seap1 && state.eit1 && !state.fc1;

  return (
    <aside
      aria-label="Tiroir de pilotage plein écran"
      className="w-[330px] sm:w-[356px] shrink-0 h-full liquid-glass-strong rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Pilotage du Poste
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            TCO · Terrain · Points d’arrêt
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Replier le tiroir de pilotage"
          className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 liquid-btn cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Controls */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* Live Synthesis Strip */}
        <div className="rounded-xl p-3 bg-slate-900/5 dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Signal C1</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-amber-300">
              {signalC1.aspect} — {signalC1.label.split(' (')[0]}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Aiguille Ag3</span>
            <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {state.kag3d
                ? 'Droite (B) · Contrôlée'
                : state.kag3g
                  ? 'Gauche (C) · Contrôlée'
                  : `Manœuvre (${agTravelRem.toFixed(1)}s)`}
            </span>
          </div>
          {(tco.sdiBell || tco.satrBell) && (
            <div className="pt-1 flex items-center gap-2 text-[11px] font-semibold text-[#E3562A] dark:text-[#FF7A52]">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {tco.sdiBell ? 'Alarme Discordance Di active' : `Sonnerie ATr (${atrRem.toFixed(0)}s)`}
              </span>
            </div>
          )}
          {approachReadyToDestroy && (
            <div className="pt-1 text-[11px] font-medium text-[#C84B6E] dark:text-[#F7B500]">
              SEAp C1 libéré : appuyez à nouveau sur l’itinéraire pour détruire EIt C1.
            </div>
          )}
        </div>

        {/* Section 1: Mini-TCO Routes & Rotary FC1 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>Pupitre TCO</span>
            <span className="font-mono text-[10px] font-normal text-slate-500 dark:text-slate-400">
              Touches 1 · 2 · 3
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* AC (DA) */}
            <button
              type="button"
              {...bindMomentary('ac')}
              className={`liquid-btn p-2.5 rounded-xl border text-center cursor-pointer select-none ${
                tco.vac
                  ? 'bg-[#F7B500]/20 border-[#F7B500] text-amber-900 dark:text-[#F7B500]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE]'
              }`}
            >
              <div className="text-[10px] font-mono opacity-75">AC (DA)</div>
              <div className="text-sm font-mono font-bold mt-0.5">A → C</div>
              <div className="text-[10px] opacity-75 mt-0.5">
                {state.ritac ? 'Formé' : state.citac ? 'Cde…' : 'Touche 2'}
              </div>
            </button>

            {/* AB (DA) */}
            <button
              type="button"
              {...bindMomentary('ab')}
              className={`liquid-btn p-2.5 rounded-xl border text-center cursor-pointer select-none ${
                tco.vab
                  ? 'bg-[#F7B500]/20 border-[#F7B500] text-amber-900 dark:text-[#F7B500]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE]'
              }`}
            >
              <div className="text-[10px] font-mono opacity-75">AB (DA)</div>
              <div className="text-sm font-mono font-bold mt-0.5">A → B</div>
              <div className="text-[10px] opacity-75 mt-0.5">
                {!state.tpab && state.ritab ? 'Formé' : !state.tpab && state.citab ? 'Cde…' : 'Touche 1'}
              </div>
            </button>

            {/* AB (TP) */}
            <button
              type="button"
              {...bindMomentary('abp')}
              className={`liquid-btn p-2.5 rounded-xl border text-center cursor-pointer select-none ${
                tco.vabp
                  ? 'bg-[#F7B500]/30 border-[#F7B500] text-amber-950 dark:text-[#FFE07D]'
                  : 'bg-[#F7B500]/10 border-[#F7B500]/45 text-amber-900 dark:text-[#F7B500] hover:border-[#F7B500]'
              }`}
            >
              <div className="text-[10px] font-mono opacity-80">AB (TP)</div>
              <div className="text-sm font-mono font-bold mt-0.5">B · TP</div>
              <div className="text-[10px] opacity-80 mt-0.5">
                {state.tpab ? 'Actif' : 'Touche 3'}
              </div>
            </button>
          </div>

          {/* Auxiliary TCO Row */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={toggleFc1}
              className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-semibold cursor-pointer ${
                !state.fc1
                  ? 'bg-[#C84B6E]/25 border-[#C84B6E] text-[#9F1239] dark:text-[#FDA4AF]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-200'
              }`}
            >
              FC1 : {state.fc1 ? 'N' : 'Fermé'}
            </button>

            <button
              type="button"
              {...bindMomentary('asndi')}
              className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-semibold cursor-pointer select-none ${
                tco.sdiBell
                  ? 'bg-[#E3562A] text-white border-[#E3562A]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-200'
              }`}
            >
              A SnDi
            </button>

            <button
              type="button"
              {...bindMomentary('atr')}
              className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-semibold cursor-pointer select-none ${
                state.atr5
                  ? 'bg-[#F7B500]/25 border-[#F7B500] text-amber-900 dark:text-[#F7B500]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-200'
              }`}
            >
              A.Tr {state.atr5 ? `${Math.ceil(atrRem)}s` : ''}
            </button>
          </div>
        </div>

        {/* Section 2: Track Circuits, Pedal DA1, Signals & Switch Controls */}
        <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Terrain & Circuits de Voie
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'zap1', label: 'ZApC1', free: state.zap1 },
                { id: 'rv5', label: 'Z5 (Ag3)', free: state.rv5 },
                { id: 'rv11', label: 'Z11 (B)', free: state.rv11 },
                { id: 'rv13', label: 'Z13 (C)', free: state.rv13 },
              ] as const
            ).map((tc) => (
              <button
                key={tc.id}
                type="button"
                onClick={() => toggleTrack(tc.id)}
                className={`liquid-btn px-2.5 py-2 rounded-xl border text-left flex items-center justify-between text-xs font-mono cursor-pointer ${
                  tc.free
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#E3562A]/20 border-[#E3562A] text-[#9A3412] dark:text-[#FCA5A5]'
                }`}
              >
                <span className="font-semibold">{tc.label}</span>
                <span className="text-[10px]">{tc.free ? 'LIBRE' : 'OCC.'}</span>
              </button>
            ))}
          </div>

          {/* Pedal DA1 */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              pressPedal();
            }}
            onPointerUp={releasePedal}
            onPointerCancel={releasePedal}
            className={`liquid-btn w-full px-3 py-2 rounded-xl border flex items-center justify-between text-xs font-mono cursor-pointer select-none ${
              !state.pd || !state.pd1
                ? 'bg-[#F7B500]/20 border-[#F7B500] text-amber-900 dark:text-[#F7B500]'
                : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-200 hover:border-[#9B6BAE]'
            }`}
          >
            <span className="font-semibold">Pédale DA1 (Appuyer)</span>
            <span className="tabular-nums text-[10px]">
              {!state.pd ? 'ENFONCÉE' : !state.pd1 ? `Pd1 ${pdRem.toFixed(1)}s` : 'LIBRE'}
            </span>
          </button>

          {/* Downstream signals C11 / C13 & Switch Blade Faults KAg3 */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toggleTrack('ca11')}
              className={`liquid-btn px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer ${
                state.ca11
                  ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>C11</span>
              <span className="text-[10px]">{state.ca11 ? 'VL' : 'Fermé'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleTrack('ca13')}
              className={`liquid-btn px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer ${
                state.ca13
                  ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>C13</span>
              <span className="text-[10px]">{state.ca13 ? 'VL' : 'Fermé'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleTrack('klmg')}
              className={`liquid-btn px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer ${
                !state.klmg
                  ? 'bg-[#C84B6E]/20 border-[#C84B6E] text-[#9F1239] dark:text-[#FDA4AF]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>KAg3 G</span>
              <span className="text-[10px]">{state.klmg ? 'Sain' : 'DÉFAUT'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleTrack('klmd')}
              className={`liquid-btn px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center justify-between cursor-pointer ${
                !state.klmd
                  ? 'bg-[#C84B6E]/20 border-[#C84B6E] text-[#9F1239] dark:text-[#FDA4AF]'
                  : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>KAg3 D</span>
              <span className="text-[10px]">{state.klmd ? 'Sain' : 'DÉFAUT'}</span>
            </button>
          </div>
        </div>

        {/* Section 3: Breakpoints & KPG Variant */}
        <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Points d’arrêt & Variante KPG
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BREAKPOINT_LIST.map((bp) => {
              const active = state.breakpoints[bp.key];
              return (
                <button
                  key={bp.key}
                  type="button"
                  onClick={() => toggleBreakpoint(bp.key)}
                  className={`liquid-btn px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#C84B6E] text-white border-[#C84B6E]'
                      : 'bg-white/60 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {active ? '⊘ ' : ''}
                  {bp.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleExKpg}
            className="liquid-btn w-full px-3 py-2 rounded-xl border border-[#9B6BAE]/50 bg-[#9B6BAE]/12 text-xs font-medium text-[#6B21A8] dark:text-[#E9D5FF] hover:bg-[#9B6BAE]/20 cursor-pointer"
          >
            Montage KPG : {state.exkpg ? 'Ancien montage' : 'Nouveau montage'}
          </button>
        </div>
      </div>
    </aside>
  );
};
