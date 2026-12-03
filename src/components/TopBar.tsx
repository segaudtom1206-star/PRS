import React from 'react';
import { RotateCcw } from 'lucide-react';

export type AppView = 'poste' | 'relais' | 'scenarios' | 'guide';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onReset: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'poste', label: 'Poste & Schémas' },
  { id: 'relais', label: 'Table des Relais' },
  { id: 'scenarios', label: 'Scénarios Guidés' },
  { id: 'guide', label: 'Principes PRS' },
];

export const TopBar: React.FC<TopBarProps> = ({ activeView, onSelectView, onReset }) => {
  return (
    <header className="sticky top-0 z-30 liquid-glass border-x-0 border-t-0 rounded-none">
      <div className="max-w-[1480px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('poste')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B6E] rounded"
        >
          Simulateur PRS
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Navigation principale" className="flex items-center gap-6 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B6E] ${
                  active
                    ? 'text-slate-950 dark:text-[#F7B500]'
                    : 'text-slate-600 dark:text-slate-300/80 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#9B6BAE] via-[#C84B6E] to-[#F7B500]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="liquid-btn inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-[#C84B6E] to-[#E3562A] text-white shadow-sm hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7B500]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>
    </header>
  );
};
