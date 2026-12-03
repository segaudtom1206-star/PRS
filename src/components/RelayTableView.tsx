import React, { useState } from 'react';
import { PrsState, RELAY_CATALOG, SchematicLayerId } from '../engine/prsTypes';

interface RelayTableViewProps {
  state: PrsState;
  onInspectInSchematic: (relayKey: string, layer: SchematicLayerId) => void;
}

const CHAIN_FILTERS: { id: SchematicLayerId | 'all'; label: string }[] = [
  { id: 'all', label: 'Tous les relais' },
  { id: 'commande', label: 'Commande' },
  { id: 'preparation', label: 'Préparation' },
  { id: 'formation', label: 'Formation' },
  { id: 'enclenchement', label: 'Enclenchement' },
  { id: 'controle', label: 'Contrôle' },
  { id: 'destructiona', label: 'Destr. Auto' },
  { id: 'destructionm', label: 'Destr. Manuelle' },
];

export const RelayTableView: React.FC<RelayTableViewProps> = ({
  state,
  onInspectInSchematic,
}) => {
  const [filter, setFilter] = useState<SchematicLayerId | 'all'>('all');

  const relays = Object.values(RELAY_CATALOG).filter(
    (r) => filter === 'all' || r.chain === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Table complète des relais du PRS
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            État temps réel, temporisations et équations booléennes de chacun des 24 relais de la bifurcation A → B / C.
          </p>
        </div>

        <div className="liquid-segment flex items-center gap-1 p-1 rounded-xl overflow-x-auto">
          {CHAIN_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === f.id
                  ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-[#F7B500] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="liquid-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/10 bg-black/[0.025] dark:bg-white/[0.03] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-3.5 px-4">Relais</th>
                <th className="py-3.5 px-4">État actuel</th>
                <th className="py-3.5 px-4">Désignation & Rôle</th>
                <th className="py-3.5 px-4">Équation booléenne</th>
                <th className="py-3.5 px-4 text-right">Schéma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-sm">
              {relays.map((r) => {
                const val = Boolean((state as unknown as Record<string, unknown>)[r.id]);
                return (
                  <tr
                    key={r.id}
                    className="hover:bg-black/[0.025] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {r.code}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                      <span
                        className={
                          val
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {r.id === 'cag3'
                          ? val
                            ? '● Droite (B)'
                            : '○ Gauche (C)'
                          : val
                            ? '▲ Excité (1)'
                            : '▼ Repos (0)'}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-medium text-slate-900 dark:text-white text-xs">
                        {r.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {r.role}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-sm">
                      <code className="text-[11px] font-mono text-[#9B2C4F] dark:text-[#F7B500] break-words">
                        {r.equation}
                      </code>
                      {r.timing && (
                        <div className="text-[11px] font-mono text-[#7E3F98] dark:text-[#D8B4FE] mt-0.5">
                          {r.timing}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onInspectInSchematic(String(r.id), r.chain)}
                        className="text-xs font-semibold text-[#C84B6E] dark:text-[#F7B500] hover:underline cursor-pointer"
                      >
                        Ouvrir →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
