import React from 'react';
import { Volume2 } from 'lucide-react';
import { PrsState } from '../engine/prsTypes';
import { TcoButtonKey } from '../hooks/usePrsSimulation';

interface TcoPanelProps {
  state: PrsState;
  onButtonPress: (btn: TcoButtonKey) => void;
  onButtonRelease: (btn: TcoButtonKey) => void;
  onToggleFc1: () => void;
  onSelectRelay?: (relayKey: string) => void;
}

export const TcoPanel: React.FC<TcoPanelProps> = ({
  state,
  onButtonPress,
  onButtonRelease,
  onToggleFc1,
  onSelectRelay,
}) => {
  const { tco } = state;

  const z5CommonColor = tco.vrcz ? '#E3562A' : tco.vjcz ? '#F7B500' : '#475569';
  const z5BranchBColor = tco.vrdz ? '#E3562A' : tco.vjdz ? '#F7B500' : '#475569';
  const z5BranchCColor = tco.vrgz ? '#E3562A' : tco.vjgz ? '#F7B500' : '#475569';
  const zapColor = tco.vrzap ? '#E3562A' : tco.vjzap ? '#F7B500' : '#475569';

  const agTravelRem = state.cag3
    ? Math.max(0, 4 - (state.simTime - state.auxkagd))
    : Math.max(0, 4 - (state.simTime - state.auxkagg));
  const atrRem = state.atr5 ? Math.max(0, 10 - (state.simTime - state.auxatr)) : 0;
  const approachReady = !state.zap1 && state.seap1 && state.eit1 && !state.fc1;

  const bindMomentary = (btn: TcoButtonKey) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onButtonPress(btn);
    },
    onPointerUp: () => onButtonRelease(btn),
    onPointerCancel: () => onButtonRelease(btn),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onButtonPress(btn);
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onButtonRelease(btn);
      }
    },
  });

  return (
    <section
      aria-label="Pupitre TCO"
      className="h-full liquid-glass rounded-2xl overflow-hidden flex flex-col justify-between"
    >
      <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Tableau de Contrôle Optique (TCO)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            1er appui = Commande · 2e appui = Destruction · Touches 1, 2, 3
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
          Ag3 :{' '}
          {state.kag3d
            ? 'Droite (B)'
            : state.kag3g
              ? 'Gauche (C)'
              : `${agTravelRem.toFixed(1)} s`}
        </div>
      </div>

      {/* Upper Luminous TCO Plate */}
      <div className="p-4 bg-[#12101E]/95 text-slate-100 border-b border-white/10">
        <div className="flex items-center justify-between mb-3 text-xs font-mono">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectRelay?.('atr5')}
              className="inline-flex items-center gap-2 cursor-pointer hover:opacity-90"
            >
              <span
                className={`w-3 h-3 rounded-full border transition-colors ${
                  tco.vatr
                    ? 'bg-[#E3562A] border-[#FDBA74] shadow-[0_0_10px_#E3562A]'
                    : 'bg-[#3B1822] border-[#6B2638]'
                }`}
              />
              <span className={tco.vatr ? 'text-[#FDBA74] font-semibold' : 'text-slate-400'}>
                ATr {tco.vatr ? `(${Math.ceil(atrRem)}s)` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectRelay?.('kag3d')}
              className="inline-flex items-center gap-2 cursor-pointer hover:opacity-90"
            >
              <span
                className={`w-3 h-3 rounded-full border transition-colors ${
                  tco.vdiag
                    ? 'bg-[#E3562A] border-[#FCA5A5] shadow-[0_0_10px_#E3562A]'
                    : 'bg-[#3B1822] border-[#6B2638]'
                }`}
              />
              <span className={tco.vdiag ? 'text-[#FCA5A5] font-semibold' : 'text-slate-400'}>
                Di {state.diag ? '' : state.asndiag ? '(Acquitté)' : '(Alarme)'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            {tco.sdiBell && (
              <span className="inline-flex items-center gap-1 text-[#FCA5A5] font-semibold">
                <Volume2 className="w-3.5 h-3.5" />
                Sonnerie Di
              </span>
            )}
            {tco.satrBell && (
              <span className="inline-flex items-center gap-1 text-[#F7B500] font-semibold">
                <Volume2 className="w-3.5 h-3.5" />
                Sonnerie ATr
              </span>
            )}
          </div>
        </div>

        <svg viewBox="0 0 420 118" className="w-full h-auto select-none">
          <rect x="2" y="2" width="416" height="114" rx="12" fill="#0B0A14" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

          <text x="16" y="88" fill="#94A3B8" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
            A
          </text>
          <line x1="34" y1="84" x2="108" y2="84" stroke={zapColor} strokeWidth="7" strokeLinecap="round" />
          <text x="48" y="65" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            ZAp
          </text>
          <circle cx="54" cy="72" r="3.8" fill={tco.vjzap ? '#F7B500' : '#292524'} stroke="#475569" strokeWidth="0.8" />
          <circle cx="65" cy="72" r="3.8" fill={tco.vrzap ? '#E3562A' : '#292524'} stroke="#475569" strokeWidth="0.8" />

          <g onClick={() => onSelectRelay?.('kit1')} className="cursor-pointer">
            <text x="108" y="45" fill="#CBD5E1" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
              C1
            </text>
            <rect
              x="98"
              y="52"
              width="34"
              height="16"
              rx="8"
              fill="#1E1B2E"
              stroke={tco.vkit ? '#E3562A' : '#10B981'}
              strokeWidth="1.5"
            />
            <circle cx="109" cy="60" r="4.5" fill={tco.vkit ? '#E3562A' : '#1E1B2E'} />
            <circle cx="121" cy="60" r="4.5" fill={!tco.vkit ? '#34D399' : '#1E1B2E'} />
          </g>

          <line x1="118" y1="84" x2="200" y2="84" stroke={z5CommonColor} strokeWidth="7" strokeLinecap="round" />
          <text x="148" y="71" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            Z5
          </text>
          <text x="184" y="106" fill="#CBD5E1" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
            Ag3
          </text>

          <path
            d="M 200 84 L 242 36 L 312 36"
            fill="none"
            stroke={z5BranchCColor}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="200" y1="84" x2="312" y2="84" stroke={z5BranchBColor} strokeWidth="7" strokeLinecap="round" />

          <circle cx="215" cy="67" r="4.2" fill={tco.vagg ? '#F7B500' : '#1E1B2E'} stroke="#64748B" strokeWidth="1" />
          <circle cx="222" cy="84" r="4.2" fill={tco.vagd ? '#F7B500' : '#1E1B2E'} stroke="#64748B" strokeWidth="1" />

          <line x1="322" y1="36" x2="386" y2="36" stroke={!state.rv13 ? '#E3562A' : '#9B6BAE'} strokeWidth="7" strokeLinecap="round" />
          <text x="396" y="40" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
            C
          </text>

          <line x1="322" y1="84" x2="386" y2="84" stroke={!state.rv11 ? '#E3562A' : '#9B6BAE'} strokeWidth="7" strokeLinecap="round" />
          <text x="396" y="88" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
            B
          </text>

          <circle cx="275" cy="36" r="4.2" fill={tco.vac ? '#F7B500' : '#1E1B2E'} stroke="#475569" strokeWidth="1" />
          <circle cx="275" cy="84" r="4.2" fill={tco.vab || tco.vabp ? '#F7B500' : '#1E1B2E'} stroke="#475569" strokeWidth="1" />
        </svg>

        {approachReady && (
          <div className="mt-2.5 text-[11px] font-medium text-[#F7B500]">
            Enclenchement d’approche libéré (SEAp C1 actif) — appuyez à nouveau sur l’itinéraire pour détruire EIt C1.
          </div>
        )}
      </div>

      {/* Lower Tactile Desk */}
      <div className="p-4 flex flex-col gap-3">
        <div className="grid grid-cols-12 gap-2.5 items-stretch">
          {/* Rotary Switch C1 (FC1) */}
          <button
            type="button"
            onClick={onToggleFc1}
            title="Commutateur FC1 : fermer ou ouvrir le signal C1"
            className={`liquid-btn col-span-3 flex flex-col items-center justify-center p-2.5 rounded-xl border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B6E] ${
              !state.fc1
                ? 'bg-[#C84B6E]/20 border-[#C84B6E] text-[#9F1239] dark:text-[#FDA4AF]'
                : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-200 hover:border-[#C84B6E]/70'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-transform duration-150 ${
                !state.fc1
                  ? 'bg-[#C84B6E] border-[#FDA4AF] rotate-45 shadow-[0_0_14px_rgba(200,75,110,0.5)]'
                  : 'bg-[#7A223C] border-[#C84B6E]/70 rotate-0'
              }`}
            >
              <span className="w-1 h-6 bg-white/95 rounded-full" />
            </div>
            <span className="mt-1.5 text-[11px] font-mono font-semibold">
              C1 {state.fc1 ? 'Normal' : 'Fermé'}
            </span>
          </button>

          {/* Route buttons */}
          <div className="col-span-9 grid grid-cols-3 gap-2">
            {/* AC (DA) */}
            <button
              type="button"
              {...bindMomentary('ac')}
              className={`liquid-btn relative flex flex-col items-center justify-between p-2.5 rounded-xl border select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7B500] ${
                tco.vac
                  ? 'bg-[#F7B500]/18 border-[#F7B500] text-amber-950 dark:text-[#F7B500]'
                  : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE]'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-[10px] font-mono opacity-75">AC (DA)</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    tco.vac ? 'bg-[#F7B500] shadow-[0_0_8px_#F7B500]' : 'bg-slate-300 dark:bg-white/15'
                  }`}
                />
              </div>
              <span className="text-lg font-mono font-bold my-1">A → C</span>
              <span className="text-[10px] opacity-75">
                {state.ritac ? 'Formé' : state.citac ? 'Commande' : 'Déviée'}
              </span>
            </button>

            {/* AB (DA) */}
            <button
              type="button"
              {...bindMomentary('ab')}
              className={`liquid-btn relative flex flex-col items-center justify-between p-2.5 rounded-xl border select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7B500] ${
                tco.vab
                  ? 'bg-[#F7B500]/18 border-[#F7B500] text-amber-950 dark:text-[#F7B500]'
                  : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-800 dark:text-slate-100 hover:border-[#9B6BAE]'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-[10px] font-mono opacity-75">AB (DA)</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    tco.vab ? 'bg-[#F7B500] shadow-[0_0_8px_#F7B500]' : 'bg-slate-300 dark:bg-white/15'
                  }`}
                />
              </div>
              <span className="text-lg font-mono font-bold my-1">A → B</span>
              <span className="text-[10px] opacity-75">
                {!state.tpab && state.ritab ? 'Formé' : !state.tpab && state.citab ? 'Commande' : 'Directe'}
              </span>
            </button>

            {/* AB (TP) */}
            <button
              type="button"
              {...bindMomentary('abp')}
              className={`liquid-btn relative flex flex-col items-center justify-between p-2.5 rounded-xl border select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7B500] ${
                tco.vabp
                  ? 'bg-[#F7B500]/28 border-[#F7B500] text-amber-950 dark:text-[#FFE07D]'
                  : 'bg-[#F7B500]/10 border-[#F7B500]/45 text-amber-950 dark:text-[#F7B500] hover:border-[#F7B500]'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-[10px] font-mono opacity-80">AB (TP)</span>
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    tco.vabp ? 'bg-[#F7B500] shadow-[0_0_8px_#F7B500]' : 'bg-[#F7B500]/30'
                  }`}
                />
              </div>
              <span className="text-lg font-mono font-bold my-1">B · TP</span>
              <span className="text-[10px] opacity-80">
                {state.tpab ? 'Permanent' : state.ctpab ? 'En cours' : 'Tracé perm.'}
              </span>
            </button>
          </div>
        </div>

        {/* Auxiliary Controls */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            {...bindMomentary('testz')}
            className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-medium select-none cursor-pointer ${
              state.testz
                ? 'bg-[#F7B500] text-slate-950 border-[#F7B500]'
                : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#9B6BAE]'
            }`}
          >
            Test Z
          </button>

          <button
            type="button"
            {...bindMomentary('testag')}
            className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-medium select-none cursor-pointer ${
              state.testag
                ? 'bg-[#F7B500] text-slate-950 border-[#F7B500]'
                : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#9B6BAE]'
            }`}
          >
            Test Ag
          </button>

          <button
            type="button"
            {...bindMomentary('asndi')}
            className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-medium select-none cursor-pointer ${
              tco.sdiBell
                ? 'bg-[#E3562A] text-white border-[#E3562A]'
                : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#C84B6E]'
            }`}
          >
            A SnDi
          </button>

          <button
            type="button"
            {...bindMomentary('atr')}
            title="Annulation de Transit Souple (maintien 10 s)"
            className={`liquid-btn px-2 py-2 rounded-xl border text-xs font-mono font-medium select-none cursor-pointer ${
              state.atr5
                ? 'bg-[#F7B500]/22 border-[#F7B500] text-amber-950 dark:text-[#F7B500]'
                : 'bg-white/65 dark:bg-white/[0.04] border-slate-300/80 dark:border-white/12 text-slate-700 dark:text-slate-300 hover:border-[#9B6BAE]'
            }`}
          >
            A.Tr. {state.atr5 ? `(${Math.ceil(atrRem)}s)` : ''}
          </button>
        </div>
      </div>
    </section>
  );
};
