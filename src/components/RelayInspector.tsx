import React from 'react';
import { Trash2 } from 'lucide-react';
import { PrsState, RELAY_CATALOG, RelayEventLog, SchematicLayerId } from '../engine/prsTypes';

interface RelayInspectorProps {
  state: PrsState;
  selectedRelay: string | null;
  onSelectRelay: (key: string) => void;
  onJumpToLayer: (layer: SchematicLayerId) => void;
  events: RelayEventLog[];
  onClearEvents: () => void;
}

const QUICK_RELAYS: (keyof PrsState)[] = [
  'rec',
  'red',
  'citab',
  'citac',
  'tpab',
  'cag3',
  'eit1',
  'ritab',
  'ritac',
  'tr5i',
  'kit1',
  'kpg1',
  'seap1',
  'cleap1',
  'aleap1',
];

export const RelayInspector: React.FC<RelayInspectorProps> = ({
  state,
  selectedRelay,
  onSelectRelay,
  onJumpToLayer,
  events,
  onClearEvents,
}) => {
  const activeKey = selectedRelay ?? 'eit1';
  const info = RELAY_CATALOG[activeKey] ?? RELAY_CATALOG.eit1;
  const rawVal = (state as unknown as Record<string, unknown>)[info.id];
  const isEnergized = typeof rawVal === 'boolean' ? rawVal : false;

  const stateLabel =
    info.id === 'cag3'
      ? isEnergized
        ? 'Position Droite (B)'
        : 'Position Gauche (C)'
      : info.id === 'tr5i'
        ? isEnergized
          ? 'Libre (Travail)'
          : 'Enclenché (Chuté)'
        : info.id === 'seap1'
          ? isEnergized
            ? 'Approche Libre (Travail)'
            : 'Approche Armée (Chuté)'
          : isEnergized
            ? 'Excité (Travail)'
            : 'Repos (Chuté)';

  return (
    <aside className="flex flex-col gap-5">
      {/* Live Relay Matrix + Selected Relay Inspector */}
      <section className="liquid-glass rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Inspecteur de Relais
          </h2>
          <button
            type="button"
            onClick={() => onJumpToLayer(info.chain)}
            className="text-xs font-semibold text-[#C84B6E] dark:text-[#F7B500] hover:underline cursor-pointer"
          >
            Voir le schéma
          </button>
        </div>

        {/* Compact Live Relay Selector Grid */}
        <div className="p-3 border-b border-slate-200/70 dark:border-white/10 grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {QUICK_RELAYS.map((key) => {
            const item = RELAY_CATALOG[key];
            if (!item) return null;
            const on = Boolean(state[key]);
            const isSel = activeKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectRelay(key)}
                className={`liquid-btn px-2 py-1.5 rounded-xl border text-left cursor-pointer ${
                  isSel
                    ? 'border-[#C84B6E] bg-[#C84B6E]/18 text-slate-950 dark:text-[#F7B500]'
                    : on
                      ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-900 dark:text-emerald-300'
                      : 'border-slate-300/70 dark:border-white/10 bg-white/55 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:border-[#9B6BAE]'
                }`}
              >
                <div className="text-[11px] font-mono font-semibold truncate">{item.code}</div>
                <div className="text-[10px] font-mono opacity-80">
                  {key === 'cag3' ? (on ? 'D (B)' : 'G (C)') : on ? '1 · ON' : '0 · OFF'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Relay Deep Details */}
        <div className="p-4 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="font-mono text-base font-bold text-slate-900 dark:text-white">
                {info.code}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{info.name}</div>
            </div>
            <div
              className={`text-xs font-mono font-semibold ${
                isEnergized
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {stateLabel}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {info.role}
          </p>

          <div className="p-3 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/10 dark:border-white/10">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              Équation logique
            </div>
            <code className="block text-[11px] font-mono text-[#9B2C4F] dark:text-[#F7B500] break-words leading-relaxed">
              {info.equation}
            </code>
            {info.timing && (
              <div className="mt-1.5 text-[11px] font-mono text-[#7E3F98] dark:text-[#D8B4FE]">
                Temporisation : {info.timing}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Real-time Chronological Relay Event Log */}
      <section className="liquid-glass rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Chronogramme des basculements
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {events.length} événement{events.length > 1 ? 's' : ''} enregistré{events.length > 1 ? 's' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearEvents}
            disabled={events.length === 0}
            title="Effacer le journal"
            className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-200/60 dark:divide-white/10">
          {events.length === 0 ? (
            <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
              Actionnez un itinéraire sur le TCO pour observer la cascade exacte des relais en temps réel.
            </div>
          ) : (
            events.slice(0, 40).map((ev) => (
              <div
                key={ev.id}
                className="px-4 py-2 flex items-center justify-between gap-3 text-xs hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                    {ev.simTime.toFixed(1)}s
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white shrink-0">
                    {ev.relay}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 truncate">
                    {ev.label}
                  </span>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold shrink-0 ${
                    ev.to
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[#C84B6E] dark:text-[#FDA4AF]'
                  }`}
                >
                  {ev.to ? '▲ 1' : '▼ 0'}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </aside>
  );
};
