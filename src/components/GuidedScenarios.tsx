import React from 'react';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { GUIDED_SCENARIOS, PrsState, SchematicLayerId } from '../engine/prsTypes';

interface GuidedScenariosProps {
  state: PrsState;
  activeScenarioId: string | null;
  onStartScenario: (scenarioId: string, recommendedLayer: SchematicLayerId) => void;
  onStopScenario: () => void;
}

export const GuidedScenarios: React.FC<GuidedScenariosProps> = ({
  state,
  activeScenarioId,
  onStartScenario,
  onStopScenario,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Scénarios Pédagogiques Guidés
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Sélectionnez un exercice pratique : un bandeau vitré de suivi reste actif au-dessus du poste et valide automatiquement chaque étape selon l’état réel des relais.
          </p>
        </div>

        {activeScenarioId && (
          <button
            type="button"
            onClick={onStopScenario}
            className="liquid-btn px-3.5 py-2 rounded-xl text-xs font-medium liquid-glass text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            Quitter le scénario actif
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {GUIDED_SCENARIOS.map((sc) => {
          const isSelected = activeScenarioId === sc.id;
          const completedSteps = sc.steps.filter((step) => step.check(state)).length;
          return (
            <article
              key={sc.id}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                isSelected
                  ? 'liquid-glass-strong ring-1 ring-[#F7B500]'
                  : 'liquid-glass'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{sc.difficulty}</span>
                  <span className="font-mono tabular-nums">
                    {sc.steps.length} étapes
                  </span>
                </div>

                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {sc.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {sc.subtitle}
                </p>

                <ol className="space-y-2 pt-2.5 border-t border-slate-200/70 dark:border-white/10">
                  {sc.steps.map((step, i) => {
                    const done = isSelected && step.check(state);
                    return (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span>{step.title}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {isSelected ? `En cours (${completedSteps}/${sc.steps.length})` : 'Prêt à démarrer'}
                </span>
                <button
                  type="button"
                  onClick={() => onStartScenario(sc.id, sc.steps[0].recommendedLayer)}
                  className="liquid-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#9B6BAE] via-[#C84B6E] to-[#E3562A] text-white shadow-sm hover:opacity-95 cursor-pointer whitespace-nowrap"
                >
                  {isSelected ? 'Retour au poste' : 'Lancer cet exercice'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
