import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SchematicLayerId } from '../engine/prsTypes';

interface PrsGuideViewProps {
  onOpenLayer: (layer: SchematicLayerId) => void;
}

const CHAINS_GUIDE: {
  num: string;
  layer: SchematicLayerId;
  title: string;
  summary: string;
  keyRelays: string;
}[] = [
  {
    num: '01',
    layer: 'commande',
    title: 'Chaîne de Commande',
    summary:
      'Enregistre l’impulsion de l’aiguilleur sur les boutons du TCO. Le premier appui excite ReC (Commande) et mémorise CIt AB, CIt AC ou CTP AB / TP AB (Tracé Permanent). Un second appui sur un itinéraire déjà actif excite ReD (Destruction).',
    keyRelays: 'RBn · ReC · ReD · CIt AB · CIt AC · CTP AB · TP AB',
  },
  {
    num: '02',
    layer: 'preparation',
    title: 'Chaîne de Préparation (Aiguilles)',
    summary:
      'Oriente le relais polarisé CAg 3 vers la Droite (voie directe B) ou vers la Gauche (voie déviée C), à condition impérative que la zone d’aiguille Z5 soit libre (RV 5) et non verrouillée en transit (Tr 5 I), ou secourue par ATr 5.',
    keyRelays: 'CAg 3 (D / G) · RV 5 · Tr 5 I · ATr 5',
  },
  {
    num: '03',
    layer: 'formation',
    title: 'Chaîne de Formation',
    summary:
      'Dès que l’aiguille est commandée dans la position requise, le relais bistable EIt C1 (Enclenchement d’Itinéraire) s’excite, suivi immédiatement par le relais d’itinéraire RIt AB ou RIt AC qui fait retomber la commande initiale CIt.',
    keyRelays: 'EIt C1 · RIt AB · RIt AC',
  },
  {
    num: '04',
    layer: 'enclenchement',
    title: 'Enclenchement de Transit Souple',
    summary:
      'La montée de EIt C1 fait chuter Tr 5 I : tant que l’itinéraire n’est pas détruit et que la zone Z5 n’est pas libérée, il est électriquement impossible de manœuvrer l’aiguille Ag3 sous un train.',
    keyRelays: 'Tr 5 I · EIt C1 · RV 5 · ATr 5 (10 s)',
  },
  {
    num: '05',
    layer: 'controle',
    title: 'Chaîne de Contrôle & Signalisation',
    summary:
      'Vérifie en continu l’enclenchement (EIt C1), le commutateur FC1, le collage mécanique des lames d’aiguille (KAg3 D ou KAg3 G après 4 s) et la libération de Z5 pour exciter KIt C1 et ouvrir le signal C1 (VL, Avertissement ou RR30).',
    keyRelays: 'KIt C1 · CC1 · KAg3 D / G · FC1',
  },
  {
    num: '06',
    layer: 'destructiona',
    title: 'Destruction Automatique (DA) & Montage KPG',
    summary:
      'Au passage du train, la pédale DA1 (Pd1 → impulsion KPd1 de 2 s) conjuguée à l’occupation de Z5 (!RV 5) excite KPg 1. Dès que le train libère Z5, KPg 1 détruit EIt C1 — sauf en Tracé Permanent (TP AB). Deux variantes câblées sont comparables : Nouveau et Ancien montage KPG.',
    keyRelays: 'Pd 1 (5 s) · KPd 1 (2 s) · KPg 1 (1 s)',
  },
  {
    num: '07',
    layer: 'destructionm',
    title: 'Destruction Manuelle & Enclenchement d’Approche',
    summary:
      'Si ZApC1 est libre, un second appui détruit immédiatement l’itinéraire. Si un train est en approche (!ZApC1) alors que C1 s’est déjà ouvert (!SEAp C1), l’aiguilleur doit fermer FC1 puis demander la destruction : la minuterie Mn LEAp impose alors 20 s de sécurité avant libération de SEAp C1, suivie d’un nouvel appui de destruction.',
    keyRelays: 'SEAp C1 · CLEAp C1 · Mn LEAp (20 s) · ALEAp C1',
  },
];

export const PrsGuideView: React.FC<PrsGuideViewProps> = ({ onOpenLayer }) => {
  return (
    <div className="space-y-8 max-w-5xl">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Architecture d’un Poste à Relais à Transit Souple (PRS)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Ce simulateur reproduit fidèlement les équations de sécurité ferroviaire du modèle pédagogique PRS conçu par Jean-Michel Wolff (V.1.04, 2001–2003), enrichi d’un mode plein écran pilotable, d’une vue multi-chaînes et d’un train virtuel animé.
        </p>
      </div>

      {/* Shortcuts Summary Card */}
      <div className="liquid-glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Raccourcis clavier du poste
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Actifs dans la vue Poste standard comme en mode Plein Écran sur le schéma électrique.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-800 dark:text-slate-200">
          <span><strong>1</strong> : AB (DA)</span>
          <span aria-hidden="true">·</span>
          <span><strong>2</strong> : AC (DA)</span>
          <span aria-hidden="true">·</span>
          <span><strong>3</strong> : AB (TP)</span>
          <span aria-hidden="true">·</span>
          <span><strong>T</strong> : Train</span>
          <span aria-hidden="true">·</span>
          <span><strong>Espace</strong> : Pause</span>
          <span aria-hidden="true">·</span>
          <span><strong>F</strong> : Plein écran</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHAINS_GUIDE.map((item) => (
          <div
            key={item.num}
            className="liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>Chaîne {item.num}</span>
                <span>{item.keyRelays.split(' · ')[0]}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {item.num}. {item.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {item.keyRelays}
              </span>
              <button
                type="button"
                onClick={() => onOpenLayer(item.layer)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C84B6E] dark:text-[#F7B500] hover:underline shrink-0 cursor-pointer"
              >
                Ouvrir le schéma
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
