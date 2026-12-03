import React from 'react';
import { Play, Square } from 'lucide-react';
import { PrsState } from '../engine/prsTypes';
import { TrackZoneKey } from '../hooks/usePrsSimulation';

interface TrackViewportProps {
  state: PrsState;
  onToggleTrack: (zone: TrackZoneKey) => void;
  onPedalPress: () => void;
  onPedalRelease: () => void;
  onLaunchTrain: () => void;
  onStopTrain: () => void;
}

function getTrackPoint(pos: number, branch: 'B' | 'C' | null): { x: number; y: number; angle: number } {
  const x = Math.max(-180, Math.min(1080, pos));
  if (branch !== 'C' || x <= 450) {
    return { x, y: 168, angle: 0 };
  }
  if (x < 565) {
    const t = (x - 450) / (565 - 450);
    const y = 168 - t * (168 - 78);
    const angle = -Math.atan2(168 - 78, 565 - 450) * (180 / Math.PI);
    return { x, y, angle };
  }
  return { x, y: 78, angle: 0 };
}

export const TrackViewport: React.FC<TrackViewportProps> = ({
  state,
  onToggleTrack,
  onPedalPress,
  onPedalRelease,
  onLaunchTrain,
  onStopTrain,
}) => {
  const { signalC1, train } = state;

  const elapsedToRight = Math.min(1, Math.max(0, (state.simTime - state.auxkagd) / 4));
  const elapsedToLeft = Math.min(1, Math.max(0, (state.simTime - state.auxkagg) / 4));
  const switchRightness = state.cag3 ? elapsedToRight : 1 - elapsedToLeft;
  const bladeEndY = 148 + switchRightness * 20;

  const pdRem = !state.pd1 ? Math.max(0, 5 - (state.simTime - state.auxpd)) : 0;
  const kpdRem = state.kpd1 ? Math.max(0, 2 - (state.simTime - state.auxpd1)) : 0;

  const carOffsets = [0, -46, -92];

  const trainStatusText =
    train.status === 'stopped_signal'
      ? 'Arrêté devant C1 fermé'
      : train.status === 'approaching'
        ? 'En approche sur ZApC1'
        : train.status === 'crossing'
          ? `Franchissement Z5 → ${train.branch === 'C' ? 'Voie C' : 'Voie B'}`
          : train.status === 'clearing'
            ? `Dégagement vers ${train.branch === 'C' ? 'Z13 (C)' : 'Z11 (B)'}`
            : 'Aucun train en ligne';

  return (
    <section
      aria-label="Voie ferrée et signalisation terrain"
      className="h-full liquid-glass rounded-2xl overflow-hidden flex flex-col justify-between"
    >
      {/* Header bar */}
      <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Terrain — Bifurcation A vers B / C
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            C1 : <span className="font-medium text-slate-900 dark:text-[#F7B500]">{signalC1.label}</span>
            <span aria-hidden="true"> · </span>
            <span>{trainStatusText}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!train.active ? (
            <button
              type="button"
              onClick={onLaunchTrain}
              className="liquid-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Lancer un train (T)
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopTrain}
              className="liquid-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#E3562A] hover:bg-[#C84B6E] text-white shadow-sm whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3562A]"
            >
              <Square className="w-3 h-3 fill-current" />
              Retirer le train (T)
            </button>
          )}
        </div>
      </div>

      {/* Interactive SVG Track Stage */}
      <div className="p-3 bg-[#100F1B]/94 relative">
        <svg viewBox="0 0 980 262" className="w-full h-auto select-none">
          <defs>
            <pattern id="ballastGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(255,255,255,0.045)"
                strokeWidth="0.7"
              />
            </pattern>
            <linearGradient id="sncfTrainBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9B6BAE" />
              <stop offset="55%" stopColor="#C84B6E" />
              <stop offset="100%" stopColor="#E3562A" />
            </linearGradient>
            <filter id="signalGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width="980" height="262" rx="12" fill="url(#ballastGrid)" />

          {/* Insulated Joints */}
          {[328, 612].map((jx) => (
            <line key={jx} x1={jx} y1="154" x2={jx} y2="182" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
          ))}
          <line x1="612" y1="64" x2="612" y2="92" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />

          {/* Track Rails */}
          <line
            x1="28"
            y1="168"
            x2="326"
            y2="168"
            stroke={!state.zap1 ? '#E3562A' : '#52506B'}
            strokeWidth={!state.zap1 ? 6 : 5}
            strokeLinecap="round"
          />

          <line
            x1="330"
            y1="168"
            x2="610"
            y2="168"
            stroke={!state.rv5 ? '#E3562A' : state.ritab ? '#F7B500' : '#52506B'}
            strokeWidth={!state.rv5 || state.ritab ? 6 : 5}
            strokeLinecap="round"
          />

          <path
            d="M 450 168 L 565 78 L 610 78"
            fill="none"
            stroke={!state.rv5 && !state.cag3 ? '#E3562A' : state.ritac ? '#F7B500' : '#52506B'}
            strokeWidth={(!state.rv5 && !state.cag3) || state.ritac ? 6 : 5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Switch Blades Ag3 */}
          <line
            x1="450"
            y1="168"
            x2="490"
            y2={bladeEndY}
            stroke={state.kag3d || state.kag3g ? '#F7B500' : '#E3562A'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="450" cy="168" r="4.5" fill="#100F1B" stroke="#F7B500" strokeWidth="2" />
          <text x="478" y="198" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
            Ag3
          </text>

          <line
            x1="614"
            y1="168"
            x2="930"
            y2="168"
            stroke={!state.rv11 ? '#E3562A' : '#52506B'}
            strokeWidth={!state.rv11 ? 6 : 5}
            strokeLinecap="round"
          />
          <text x="942" y="173" fill="#F8FAFC" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono">
            B
          </text>

          <line
            x1="614"
            y1="78"
            x2="930"
            y2="78"
            stroke={!state.rv13 ? '#E3562A' : '#52506B'}
            strokeWidth={!state.rv13 ? 6 : 5}
            strokeLinecap="round"
          />
          <text x="942" y="83" fill="#F8FAFC" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono">
            C
          </text>
          <text x="8" y="173" fill="#F8FAFC" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono">
            A
          </text>

          {/* Signal C1 */}
          <g transform="translate(274, 46)">
            <text x="20" y="-8" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
              C1
            </text>
            <line x1="20" y1="88" x2="20" y2="122" stroke="#64748B" strokeWidth="3.5" />
            <rect x="4" y="0" width="32" height="90" rx="14" fill="#090810" stroke="#E2E8F0" strokeWidth="2" />
            <circle cx="20" cy="15" r="6" fill={signalC1.indicc ? '#EF4444' : '#1E1B2E'} filter={signalC1.indicc ? 'url(#signalGlow)' : undefined} />
            <circle cx="20" cy="33" r="6" fill={signalC1.indicvl ? '#22C55E' : '#1E1B2E'} filter={signalC1.indicvl ? 'url(#signalGlow)' : undefined} />
            <circle cx="20" cy="51" r="6" fill={signalC1.indics ? '#EF4444' : '#1E1B2E'} filter={signalC1.indics ? 'url(#signalGlow)' : undefined} />
            <circle cx="20" cy="69" r="6" fill={signalC1.indica ? '#F7B500' : '#1E1B2E'} filter={signalC1.indica ? 'url(#signalGlow)' : undefined} />

            <rect x="40" y="54" width="44" height="24" rx="10" fill="#090810" stroke="#E2E8F0" strokeWidth="1.8" />
            <circle cx="53" cy="66" r="5.5" fill={signalC1.indirr1 ? '#F7B500' : '#1E1B2E'} filter={signalC1.indirr1 ? 'url(#signalGlow)' : undefined} />
            <circle cx="71" cy="66" r="5.5" fill={signalC1.indirr2 ? '#F7B500' : '#1E1B2E'} filter={signalC1.indirr2 ? 'url(#signalGlow)' : undefined} />
            <text x="62" y="48" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
              RR30
            </text>
          </g>

          {/* Pedal DA1 (accessible & interactive) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Actionner la pédale DA1"
            transform="translate(350, 146)"
            onPointerDown={onPedalPress}
            onPointerUp={onPedalRelease}
            onPointerLeave={onPedalRelease}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                onPedalPress();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                onPedalRelease();
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="-24" y="-28" width="48" height="48" rx="8" fill="transparent" />
            <text x="0" y="-12" textAnchor="middle" fill="#F7B500" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">
              DA1
            </text>
            <line
              x1="-12"
              y1={state.pd ? 12 : 18}
              x2="12"
              y2="18"
              stroke={!state.pd || !state.pd1 ? '#F7B500' : '#94A3B8'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle
              cx="-12"
              cy={state.pd ? 12 : 18}
              r="5.5"
              fill={!state.pd ? '#E3562A' : !state.pd1 ? '#F7B500' : '#9B6BAE'}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </g>

          {/* Blade Controls KAg3G & KAg3D */}
          <g transform="translate(490, 26)" onClick={() => onToggleTrack('klmg')} className="cursor-pointer">
            <rect
              x="0"
              y="0"
              width="88"
              height="32"
              rx="8"
              fill={state.klmg ? (state.kag3g ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.06)') : 'rgba(200,75,110,0.32)'}
              stroke={state.klmg ? (state.kag3g ? '#10B981' : 'rgba(255,255,255,0.18)') : '#C84B6E'}
              strokeWidth="1.5"
            />
            <text x="44" y="13" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono">
              KAg3G
            </text>
            <text x="44" y="25" textAnchor="middle" fill={state.klmg ? '#CBD5E1' : '#FDA4AF'} fontSize="9" fontFamily="JetBrains Mono">
              {!state.klmg ? 'DÉFAUT' : state.kag3g ? 'CONTRÔLÉ' : 'OUVERT'}
            </text>
          </g>

          <g transform="translate(510, 198)" onClick={() => onToggleTrack('klmd')} className="cursor-pointer">
            <rect
              x="0"
              y="0"
              width="88"
              height="32"
              rx="8"
              fill={state.klmd ? (state.kag3d ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.06)') : 'rgba(200,75,110,0.32)'}
              stroke={state.klmd ? (state.kag3d ? '#10B981' : 'rgba(255,255,255,0.18)') : '#C84B6E'}
              strokeWidth="1.5"
            />
            <text x="44" y="13" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono">
              KAg3D
            </text>
            <text x="44" y="25" textAnchor="middle" fill={state.klmd ? '#CBD5E1' : '#FDA4AF'} fontSize="9" fontFamily="JetBrains Mono">
              {!state.klmd ? 'DÉFAUT' : state.kag3d ? 'CONTRÔLÉ' : 'OUVERT'}
            </text>
          </g>

          {/* Downstream signals C13 & C11 */}
          <g transform="translate(815, 22)" onClick={() => onToggleTrack('ca13')} className="cursor-pointer">
            <line x1="22" y1="36" x2="22" y2="56" stroke="#64748B" strokeWidth="3" />
            <rect x="0" y="12" width="44" height="24" rx="10" fill="#090810" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="14" cy="24" r="5" fill={!state.ca13 ? '#EF4444' : '#1E1B2E'} />
            <circle cx="30" cy="24" r="5" fill={state.ca13 ? '#22C55E' : '#1E1B2E'} />
            <text x="52" y="28" fill="#E9D5FF" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
              C13 ({state.ca13 ? 'VL' : 'Fermé'})
            </text>
          </g>

          <g transform="translate(815, 112)" onClick={() => onToggleTrack('ca11')} className="cursor-pointer">
            <line x1="22" y1="36" x2="22" y2="56" stroke="#64748B" strokeWidth="3" />
            <rect x="0" y="12" width="44" height="24" rx="10" fill="#090810" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="14" cy="24" r="5" fill={!state.ca11 ? '#EF4444' : '#1E1B2E'} />
            <circle cx="30" cy="24" r="5" fill={state.ca11 ? '#22C55E' : '#1E1B2E'} />
            <text x="52" y="28" fill="#E9D5FF" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
              C11 ({state.ca11 ? 'VL' : 'Fermé'})
            </text>
          </g>

          {/* Interactive Track Circuits */}
          {[
            { id: 'zap1' as const, label: 'ZApC1', free: state.zap1, x: 118, y: 198 },
            { id: 'rv5' as const, label: 'Z5', free: state.rv5, x: 370, y: 198 },
            { id: 'rv13' as const, label: 'Z13', free: state.rv13, x: 660, y: 20 },
            { id: 'rv11' as const, label: 'Z11', free: state.rv11, x: 660, y: 198 },
          ].map((tc) => (
            <g
              key={tc.id}
              transform={`translate(${tc.x}, ${tc.y})`}
              onClick={() => onToggleTrack(tc.id)}
              className="cursor-pointer"
            >
              <rect
                x="0"
                y="0"
                width="104"
                height="44"
                rx="10"
                fill={tc.free ? 'rgba(16,185,129,0.2)' : 'rgba(227,86,42,0.34)'}
                stroke={tc.free ? '#10B981' : '#E3562A'}
                strokeWidth="1.8"
              />
              <line x1="12" y1="12" x2="92" y2="12" stroke={tc.free ? '#6EE7B7' : '#FDBA74'} strokeWidth="1.2" opacity="0.6" />
              <text x="52" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                {tc.label}
              </text>
              <text x="52" y="38" textAnchor="middle" fill={tc.free ? '#A7F3D0' : '#FED7AA'} fontSize="9.5" fontFamily="JetBrains Mono">
                {tc.free ? 'LIBRE' : 'OCCUPÉE'}
              </text>
            </g>
          ))}

          {/* Animated SNCF Réseau Livery Train Consist */}
          {train.active && (
            <g>
              {carOffsets.map((offset, idx) => {
                const pt = getTrackPoint(train.position + offset - 20, train.branch);
                if (pt.x < -60 || pt.x > 1020) return null;
                const isLead = idx === 0;
                return (
                  <g key={idx} transform={`translate(${pt.x}, ${pt.y - 10}) rotate(${pt.angle})`}>
                    <rect
                      x="-21"
                      y="-9"
                      width="42"
                      height="17"
                      rx={isLead ? 7 : 4}
                      fill={isLead ? 'url(#sncfTrainBody)' : '#2A253F'}
                      stroke="#F8FAFC"
                      strokeWidth="1.4"
                    />
                    <rect x="-15" y="-5" width="8" height="5" rx="1.5" fill="#FDE68A" opacity="0.85" />
                    <rect x="-4" y="-5" width="8" height="5" rx="1.5" fill="#FDE68A" opacity="0.85" />
                    <rect x="7" y="-5" width={isLead ? 9 : 8} height="5" rx="1.5" fill="#FFFFFF" opacity="0.9" />
                    {isLead && <circle cx="21" cy="2" r="3" fill="#FEF08A" filter="url(#signalGlow)" />}
                    <circle cx="-12" cy="9" r="3" fill="#0B0A14" stroke="#94A3B8" strokeWidth="1" />
                    <circle cx="12" cy="9" r="3" fill="#0B0A14" stroke="#94A3B8" strokeWidth="1" />
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Footer Legend with Live Timers */}
      <div className="px-4 py-2.5 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>
          Cliquez sur <strong className="font-mono text-slate-900 dark:text-white">ZApC1 / Z5 / Z11 / Z13</strong>, <strong className="font-mono text-slate-900 dark:text-white">DA1</strong>, <strong className="font-mono text-slate-900 dark:text-white">C11 / C13</strong> ou <strong className="font-mono text-slate-900 dark:text-white">KAg3</strong>.
        </span>
        <span className="font-mono tabular-nums text-[11px]">
          Pd1 : {state.pd1 ? 'Travail' : `${pdRem.toFixed(1)}s`} · KPd1 : {state.kpd1 ? `${kpdRem.toFixed(1)}s` : 'Repos'} · KPg1 : {state.kpg1 ? 'Actif' : 'Repos'}
        </span>
      </div>
    </section>
  );
};
