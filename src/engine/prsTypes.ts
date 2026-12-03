export type SchematicLayerId =
  | 'commande'
  | 'preparation'
  | 'formation'
  | 'enclenchement'
  | 'controle'
  | 'destructiona'
  | 'destructionm';

export interface BreakpointsState {
  citCtp: boolean; // pacit
  cag: boolean;    // pacag
  eitO: boolean;   // !pacommande
  rit: boolean;    // parit
  eitF: boolean;   // paferme
}

export type SignalAspect = 'C' | 'S' | 'A' | 'VL' | 'RR30' | 'RR30_A';

export interface TrainState {
  active: boolean;
  /** Position along the track in meters-equivalent: 0 (far left A) -> 1000 (end of B/C) */
  position: number;
  /** Length of the train consist */
  length: number;
  /** Current speed in units/sec */
  speed: number;
  /** Target cruise speed */
  targetSpeed: number;
  /** Branch taken once past the switch Ag3 ('B' | 'C' | null before switch) */
  branch: 'B' | 'C' | null;
  /** Status label */
  status: 'idle' | 'approaching' | 'stopped_signal' | 'crossing' | 'clearing' | 'derailed_warning';
}

export interface RelayEventLog {
  id: number;
  simTime: number;
  relay: string;
  label: string;
  from: boolean;
  to: boolean;
  category: SchematicLayerId | 'terrain' | 'alarme';
}

export interface PrsState {
  /** Simulated clock in seconds */
  simTime: number;
  /** 400ms clock pulse for flashing indicators */
  pulse: boolean;
  auxPulse: number;

  // --- Physical button press states & 2-tick latches ---
  brbnab: boolean;
  xrbnab: boolean;
  xxrbnab: boolean;
  brbnac: boolean;
  xrbnac: boolean;
  xxrbnac: boolean;
  brbnabp: boolean;
  xrbnabp: boolean;
  xxrbnabp: boolean;
  bnas: boolean;
  xbnas: boolean;
  xxbnas: boolean;
  bnatr: boolean;
  testag: boolean;
  testz: boolean;

  // --- Track & Field inputs ---
  zap1: boolean; // Zone d'approche ZApC1 (true = libre)
  rv5: boolean;  // Zone d'aiguille Z5 (true = libre)
  rv11: boolean; // Zone aval Z11 voie directe B (true = libre)
  rv13: boolean; // Zone aval Z13 voie déviée C (true = libre)
  ca11: boolean; // Signal aval C11 (true = ouvert VL, false = fermé)
  ca13: boolean; // Signal aval C13 (true = ouvert VL, false = fermé)
  klmd: boolean; // Contrôle lame droite sain (true = OK)
  klmg: boolean; // Contrôle lame gauche sain (true = OK)
  pd: boolean;   // Pédale DA1 (true = libre / non appuyée, false = enfoncée)
  fc1: boolean;  // Commutateur signal C1 (true = normal, false = fermé)

  // --- Relays (exact ActionScript variables) ---
  rbnab: boolean;
  rbnac: boolean;
  rbnabp: boolean;
  rbnas: boolean;

  rec: boolean;
  red: boolean;
  citab: boolean;
  citac: boolean;
  ctpab: boolean;
  tpab: boolean;
  ritab: boolean;
  ritac: boolean;

  eit1: boolean;
  cag3: boolean; // true = Droite (vers B), false = Gauche (vers C)
  kag3d: boolean;
  kag3g: boolean;
  tr5i: boolean; // true = libre (non enclenché), false = enclenché en transit
  kit1: boolean;

  pd1: boolean;
  kpd1: boolean;
  kpg1: boolean;

  seap1: boolean;
  cleap1: boolean;
  aleap1: boolean;
  mn1h: boolean;
  mn1b: boolean;
  /** 0 to 20 seconds for Mn LEAp mechanical timer */
  mnProgress: number;
  mnDirection: 'idle' | 'winding' | 'unwinding';

  atr5: boolean;
  diag: boolean;
  asndiag: boolean;

  // --- Internal timers (in simTime seconds) ---
  auxpd: number;
  auxpd1: number;
  auxkpg: number;
  auxkagd: number;
  auxkagg: number;
  auxdiag: number;
  auxatr: number;

  // --- Configuration options ---
  exkpg: boolean; // false = Nouveau montage KPG, true = Ancien montage KPG
  breakpoints: BreakpointsState;

  // --- Derived visual states (TCO & Signals) ---
  tco: {
    sdiBell: boolean;
    satrBell: boolean;
    vfc1: boolean;
    vagg: boolean;
    vagd: boolean;
    vkit: boolean;
    vjzap: boolean;
    vrzap: boolean;
    vrcz: boolean;
    vrdz: boolean;
    vrgz: boolean;
    vjcz: boolean;
    vjdz: boolean;
    vjgz: boolean;
    vdiag: boolean;
    vatr: boolean;
    vac: boolean;
    vab: boolean;
    vabp: boolean;
  };
  signalC1: {
    aspect: SignalAspect;
    label: string;
    indicc: boolean;  // Feu rouge supérieur (Carré)
    indics: boolean;  // Feu rouge inférieur (Sémaphore/Carré)
    indica: boolean;  // Feu jaune (Avertissement)
    indicvl: boolean; // Feu vert (Voie Libre)
    indirr1: boolean; // Ralentissement 30 haut
    indirr2: boolean; // Ralentissement 30 bas
  };

  // --- Automated Train ---
  train: TrainState;
}

export interface RelayInfo {
  id: keyof PrsState | string;
  code: string;
  name: string;
  chain: SchematicLayerId;
  role: string;
  equation: string;
  timing?: string;
}

export const RELAY_CATALOG: Record<string, RelayInfo> = {
  rbnab: {
    id: 'rbnab',
    code: 'RBn AB',
    name: 'Répétiteur Bouton Itinéraire AB (DA)',
    chain: 'commande',
    role: 'Répète l’impulsion sur le bouton d’itinéraire A → B à Destruction Automatique.',
    equation: 'Action opérateur sur bouton B (DA)',
  },
  rbnabp: {
    id: 'rbnabp',
    code: 'RBn AB(TP)',
    name: 'Répétiteur Bouton Itinéraire AB (Tracé Permanent)',
    chain: 'commande',
    role: 'Répète l’impulsion sur le bouton A → B à Tracé Permanent.',
    equation: 'Action opérateur sur bouton B jaune (TP)',
  },
  rbnac: {
    id: 'rbnac',
    code: 'RBn AC',
    name: 'Répétiteur Bouton Itinéraire AC (DA)',
    chain: 'commande',
    role: 'Répète l’impulsion sur le bouton d’itinéraire A → C (voie déviée).',
    equation: 'Action opérateur sur bouton C (DA)',
  },
  rec: {
    id: 'rec',
    code: 'ReC',
    name: 'Relais d’Enregistrement de Commande',
    chain: 'commande',
    role: 'S’excite lors d’un appui sur un bouton d’itinéraire non encore tracé pour lancer la commande.',
    equation: '!ReD · (RBn_AB·!CIt_AB·!RIt_AB + RBn_AC·!CIt_AC·!RIt_AC + RBn_TP·!CTP_AB·!TP_AB)',
  },
  red: {
    id: 'red',
    code: 'ReD',
    name: 'Relais d’Enregistrement de Destruction',
    chain: 'commande',
    role: 'S’excite lors d’un appui sur un itinéraire déjà commandé ou formé afin d’initier sa destruction manuelle.',
    equation: '!ReC · (RBn_AB·(CIt_AB+RIt_AB) + RBn_AC·(CIt_AC+RIt_AC) + RBn_TP·(CTP_AB+TP_AB))',
  },
  citab: {
    id: 'citab',
    code: 'CIt AB',
    name: 'Commande d’Itinéraire AB',
    chain: 'commande',
    role: 'Mémorise la demande d’itinéraire A → B jusqu’à la formation complète (RIt AB).',
    equation: '!RIt_AB · (ReC·RBn_AB + CIt_AB·!(RBn_AB·ReD) + CTP_AB·TP_AB)',
  },
  citac: {
    id: 'citac',
    code: 'CIt AC',
    name: 'Commande d’Itinéraire AC',
    chain: 'commande',
    role: 'Mémorise la demande d’itinéraire A → C (voie déviée) jusqu’à la formation (RIt AC).',
    equation: '!RIt_AC · (ReC·RBn_AC + CIt_AC·!(RBn_AC·ReD))',
  },
  ctpab: {
    id: 'ctpab',
    code: 'CTP AB',
    name: 'Commande de Tracé Permanent AB',
    chain: 'commande',
    role: 'Déclenche l’établissement du mode Tracé Permanent sur l’itinéraire A → B.',
    equation: '!(TP_AB·(CIt_AB+RIt_AB) + !TP_AB·RBn_TP·ReD) · (CTP_AB + RBn_TP·ReC)',
  },
  tpab: {
    id: 'tpab',
    code: 'TP AB',
    name: 'Tracé Permanent AB',
    chain: 'commande',
    role: 'Maintient l’itinéraire AB tracé après le passage des circulations (inhibe la destruction automatique).',
    equation: '!(!CTP_AB·RBn_TP·ReD) · (TP_AB·(RIt_AB+CIt_AB) + CTP_AB·!CIt_AC)',
  },
  cag3: {
    id: 'cag3',
    code: 'CAg 3',
    name: 'Commande d’Aiguille 3 (bistable D / G)',
    chain: 'preparation',
    role: 'Relais polarisé qui oriente l’aiguille Ag3 à Droite (vers B) ou à Gauche (vers C) si la zone Z5 est libre et non enclenchée.',
    equation: 'Vers D : (RV5 + ATr5)·Tr5I·CIt_AB  |  Vers G : (RV5 + ATr5)·Tr5I·CIt_AC',
    timing: 'Manœuvre aiguille : 4 s',
  },
  eit1: {
    id: 'eit1',
    code: 'EIt C1',
    name: 'Enclenchement d’Itinéraire C1',
    chain: 'formation',
    role: 'Relais de sécurité central (auto-maintenu) qui verrouille l’itinéraire formé dès que l’aiguille est en position conforme.',
    equation: 'Ouverture : (CIt_AB·CAg3 + CIt_AC·!CAg3·!CIt_AB)  |  Fermeture : DA ou Destruction Manuelle',
  },
  ritab: {
    id: 'ritab',
    code: 'RIt AB',
    name: 'Relais d’Itinéraire AB',
    chain: 'formation',
    role: 'Confirme la formation définitive de l’itinéraire A → B et fait chuter CIt AB.',
    equation: 'EIt_C1 · CAg3 · (RIt_AB + CIt_AB)',
  },
  ritac: {
    id: 'ritac',
    code: 'RIt AC',
    name: 'Relais d’Itinéraire AC',
    chain: 'formation',
    role: 'Confirme la formation définitive de l’itinéraire A → C (voie déviée) et fait chuter CIt AC.',
    equation: 'EIt_C1 · !CAg3 · (RIt_AC + CIt_AC·!CIt_AB)',
  },
  tr5i: {
    id: 'tr5i',
    code: 'Tr 5 I',
    name: 'Transit Souple Zone 5 (enclenchement)',
    chain: 'enclenchement',
    role: 'Tombe dès que EIt C1 monte : interdit toute manœuvre d’Ag3 tant que l’itinéraire n’est pas détruit ET Z5 libérée (ou ATr5 actionné).',
    equation: '!EIt_C1 · (Tr5I + RV5 + ATr5)',
  },
  kit1: {
    id: 'kit1',
    code: 'KIt C1',
    name: 'Contrôle d’Itinéraire C1 (commande du signal)',
    chain: 'controle',
    role: 'Autorise l’ouverture du signal C1 si l’itinéraire est formé, FC1 normal, Ag3 contrôlée, et Z5 libre (ou TP).',
    equation: 'EIt_C1 · FC1 · (KAg3G + KAg3D) · (TP_AB·RIt_AB + RV5·!KPg1·(RIt_AB+RIt_AC))',
  },
  kag3d: {
    id: 'kag3d',
    code: 'KAg3 D',
    name: 'Contrôle Impératif Aiguille 3 à Droite',
    chain: 'controle',
    role: 'Atteste du collage mécanique des lames d’Ag3 en position Droite (vers B) après 4 s de manœuvre.',
    equation: 'CAg3 · (t > 4s) · KLmD',
    timing: 'Temporisation manœuvre : 4 s',
  },
  kag3g: {
    id: 'kag3g',
    code: 'KAg3 G',
    name: 'Contrôle Impératif Aiguille 3 à Gauche',
    chain: 'controle',
    role: 'Atteste du collage mécanique des lames d’Ag3 en position Gauche (vers C) après 4 s de manœuvre.',
    equation: '!CAg3 · (t > 4s) · KLmG',
    timing: 'Temporisation manœuvre : 4 s',
  },
  pd1: {
    id: 'pd1',
    code: 'Pd 1',
    name: 'Relais Pédale DA1 (chute instantanée, montée lente)',
    chain: 'destructiona',
    role: 'Tombe au franchissement de la pédale DA1 ; reste tombé 5 s après libération.',
    equation: 'Pédale libre depuis > 5 s',
    timing: 'Temporisation montée : 5 s',
  },
  kpd1: {
    id: 'kpd1',
    code: 'KPd 1',
    name: 'Contrôle Passage Pédale 1',
    chain: 'destructiona',
    role: 'Impulsion de 2 s générée à la chute de Pd1 pour armer la destruction automatique.',
    equation: '!Pd1 · (t_chute < 2 s)',
    timing: 'Durée impulsion : 2 s',
  },
  kpg1: {
    id: 'kpg1',
    code: 'KPg 1',
    name: 'Contrôle Passage Global (destruction auto)',
    chain: 'destructiona',
    role: 'Enregistre le franchissement conjoint de DA1 puis Z5, puis détruit EIt C1 dès libération de Z5.',
    equation: 'Nouveau : !RV5·(KPd1 + KPg1·EIt_C1)  |  Ancien : !RV5·KPd1 + KPg1·EIt_C1·(!TP_AB+!RIt_AB)',
    timing: 'Chute lente : 1 s',
  },
  seap1: {
    id: 'seap1',
    code: 'SEAp C1',
    name: 'Sécurité Enclenchement d’Approche C1',
    chain: 'destructionm',
    role: 'Tombe dès l’ouverture de C1 (KIt C1) : si ZApC1 est occupée, empêche la destruction manuelle immédiate tant que la minuterie 20 s n’est pas écoulée.',
    equation: '!EIt_C1 + SEAp_C1·!KIt_C1 + CLEAp_C1·ALEAp_C1·Mn1B',
  },
  cleap1: {
    id: 'cleap1',
    code: 'CLEAp C1',
    name: 'Commande Libération Enclenchement d’Approche',
    chain: 'destructionm',
    role: 'Démarre la minuterie de 20 s lors d’une destruction manuelle avec train en approche (ZApC1 occupée) et signal FC1 fermé.',
    equation: '!FC1 · (CLEAp_C1·EIt_C1 + !ZAp1·!SEAp1·ReD·(RBn_AB·RIt_AB + RBn_AC·RIt_AC))',
  },
  aleap1: {
    id: 'aleap1',
    code: 'ALEAp C1',
    name: 'Attente Libération Enclenchement d’Approche',
    chain: 'destructionm',
    role: 'Mémorise que la minuterie Mn LEAp a atteint son contact haut (20 s) et autorise la libération au retour à zéro.',
    equation: 'CLEAp_C1 · (ALEAp_C1 + Mn1H)',
    timing: 'Armé à 20 s',
  },
  atr5: {
    id: 'atr5',
    code: 'ATr 5',
    name: 'Annulation de Transit Souple',
    chain: 'enclenchement',
    role: 'Relais de secours temporisé 10 s permettant de libérer Tr 5 I en cas de défaut persistant sur Z5.',
    equation: 'Impulsion bouton A.Tr. (maintien 10 s)',
    timing: 'Temporisation : 10 s',
  },
};

export interface GuidedScenarioStep {
  title: string;
  instruction: string;
  explanation: string;
  check: (s: PrsState) => boolean;
  recommendedLayer: SchematicLayerId;
}

export interface GuidedScenario {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Essentiel' | 'Intermédiaire' | 'Avancé';
  steps: GuidedScenarioStep[];
}

export const GUIDED_SCENARIOS: GuidedScenario[] = [
  {
    id: 'route-ab-da',
    title: '01. Itinéraire direct A → B (Destruction Automatique)',
    subtitle: 'Comprendre la chaîne complète Commande → Préparation → Formation → Contrôle → Destruction Automatique.',
    difficulty: 'Essentiel',
    steps: [
      {
        title: 'Commander l’itinéraire AB (DA)',
        instruction: 'Sur le pupitre TCO, appuyez sur le bouton gris « B » (AB DA) pour tracer l’itinéraire vers B.',
        explanation: 'RBn AB excite ReC puis CIt AB. L’aiguille Ag3 se met à manœuvrer vers la Droite (4 s) via CAg 3.',
        check: (s) => s.citab || s.ritab,
        recommendedLayer: 'commande',
      },
      {
        title: 'Attendre la formation & l’ouverture de C1',
        instruction: 'Patientez 4 secondes le temps que KAg3 D contrôle les lames, puis observez l’ouverture du signal C1.',
        explanation: 'Dès que CAg 3 est à droite, EIt C1 s’excite, Tr 5 I tombe (enclenchement), RIt AB se verrouille et KIt C1 ouvre C1 (Avertissement jaune car C11 est fermé).',
        check: (s) => s.ritab && s.kit1,
        recommendedLayer: 'controle',
      },
      {
        title: 'Ouvrir le signal aval C11 (Voie Libre)',
        instruction: 'Cliquez sur le signal C11 sur la voie pour le passer au vert (VL) et voir C1 passer au Vert.',
        explanation: 'Le canton aval étant libre et C11 ouvert, C1 présente la Voie Libre (feu vert unique).',
        check: (s) => s.ritab && s.kit1 && s.ca11,
        recommendedLayer: 'controle',
      },
      {
        title: 'Faire circuler un train pour détruire l’itinéraire',
        instruction: 'Cliquez sur « Lancer un train » au-dessus de la voie (ou actionnez ZApC1 → DA1 → Z5 manuellement).',
        explanation: 'Le franchissement de DA1 (KPd1) suivi de Z5 excite KPg 1. Dès que le train libère Z5, KPg 1 provoque la chute de EIt C1 : l’itinéraire se détruit automatiquement.',
        check: (s) => !s.eit1 && !s.ritab && s.cag3 && s.tr5i && s.simTime > 4,
        recommendedLayer: 'destructiona',
      },
    ],
  },
  {
    id: 'route-ac-devie',
    title: '02. Itinéraire voie déviée A → C (RR30)',
    subtitle: 'Observer la manœuvre d’aiguille vers la gauche et la signalisation de Ralentissement 30.',
    difficulty: 'Essentiel',
    steps: [
      {
        title: 'Commander l’itinéraire AC (DA)',
        instruction: 'Appuyez sur le bouton gris « C » (AC DA) sur le TCO.',
        explanation: 'CIt AC commande CAg 3 vers la Gauche. Si Ag3 était à droite, la manœuvre prend 4 secondes.',
        check: (s) => s.citac || s.ritac,
        recommendedLayer: 'preparation',
      },
      {
        title: 'Vérifier la présentation du Ralentissement 30 (RR30)',
        instruction: 'Attendez le contrôle KAg3 G : le signal C1 affiche deux feux jaunes (Ralentissement 30) pour la branche déviée.',
        explanation: 'En PRS SNCF, la position déviée (!CAg 3) allume les deux feux jaunes RR30 (accompagnés de l’avertissement si C13 est fermé).',
        check: (s) => s.ritac && s.kit1 && s.kag3g,
        recommendedLayer: 'controle',
      },
      {
        title: 'Détruire manuellement à voie libre',
        instruction: 'Sans train sur ZApC1, appuyez à nouveau sur le bouton « C » (AC DA) pour détruire l’itinéraire.',
        explanation: 'ReD s’excite. Comme ZApC1 est libre (zap1 = true), la destruction manuelle est immédiate et EIt C1 retombe instantanément.',
        check: (s) => !s.ritac && !s.eit1 && !s.cag3,
        recommendedLayer: 'destructionm',
      },
    ],
  },
  {
    id: 'trace-permanent',
    title: '03. Tracé Permanent AB (TP) & Montage KPG',
    subtitle: 'Maintenir un itinéraire ouvert pour plusieurs trains consécutifs sans destruction automatique.',
    difficulty: 'Intermédiaire',
    steps: [
      {
        title: 'Commander le Tracé Permanent AB (TP)',
        instruction: 'Appuyez sur le bouton jaune « B » (AB TP) du pupitre TCO.',
        explanation: 'CTP AB s’excite puis enclenche TP AB, qui à son tour excite CIt AB pour former l’itinéraire AB.',
        check: (s) => s.tpab && s.ritab && s.kit1,
        recommendedLayer: 'commande',
      },
      {
        title: 'Laisser passer un train sur Z5',
        instruction: 'Lancez un train (ou franchissez DA1 puis Z5) et observez que l’itinéraire reste tracé après son passage !',
        explanation: 'Le contact repos !(RIt_AB · TP_AB) dans la chaîne de fermeture d’EIt C1 empêche la destruction automatique : C1 se referme au passage puis se rouvre dès que Z5 est libre.',
        check: (s) => s.tpab && s.ritab && s.rv5 && s.train.position > 650,
        recommendedLayer: 'destructiona',
      },
      {
        title: 'Annuler le Tracé Permanent',
        instruction: 'Appuyez à nouveau sur le bouton jaune « B » (AB TP) pour annuler le mode permanent (l’itinéraire passe en DA).',
        explanation: 'ReD fait tomber TP AB ; l’itinéraire AB reste toutefois formé jusqu’à la prochaine destruction.',
        check: (s) => !s.tpab && s.ritab,
        recommendedLayer: 'commande',
      },
    ],
  },
  {
    id: 'enclenchement-approche',
    title: '04. Enclenchement d’Approche (Minuterie 20 s)',
    subtitle: 'Protéger un train qui approche d’un signal ouvert lors d’une destruction manuelle d’urgence.',
    difficulty: 'Avancé',
    steps: [
      {
        title: 'Établir un itinéraire ouvert (AB ou AC)',
        instruction: 'Tracez AB (DA) ou AC (DA) et attendez que C1 s’ouvre (KIt C1 excité).',
        explanation: 'Dès que KIt C1 s’excite, le relais SEAp C1 chute : l’enclenchement d’approche est armé.',
        check: (s) => s.kit1 && !s.seap1,
        recommendedLayer: 'destructionm',
      },
      {
        title: 'Occuper la zone d’approche ZApC1',
        instruction: 'Cliquez sur le circuit de voie « ZApC1 » sous la voie pour simuler un train en approche devant C1.',
        explanation: 'ZApC1 passe en rouge sur le TCO. Tenter de détruire l’itinéraire sans fermer C1 ne suffit pas !',
        check: (s) => !s.zap1 && s.eit1 && !s.seap1,
        recommendedLayer: 'destructionm',
      },
      {
        title: 'Fermer d’urgence le commutateur C1 (FC1)',
        instruction: 'Cliquez sur le commutateur rotatif rouge « C1 » en bas à gauche du TCO pour forcer la fermeture du signal.',
        explanation: 'FC1 tombe → KIt C1 chute → C1 présente le Carré (2 feux rouges) pour arrêter le train.',
        check: (s) => !s.fc1 && !s.zap1 && s.eit1,
        recommendedLayer: 'destructionm',
      },
      {
        title: 'Lancer la destruction manuelle et la minuterie Mn LEAp',
        instruction: 'Appuyez à nouveau sur le bouton de l’itinéraire tracé (B ou C) pour démarrer la minuterie 20 s (passez en vitesse 4× si souhaité).',
        explanation: 'CLEAp C1 s’excite et arme la minuterie Mn LEAp (20 s montée → ALEAp C1 → retour à zéro → SEAp C1 libéré).',
        check: (s) => s.cleap1 || (s.seap1 && !s.zap1 && !s.fc1),
        recommendedLayer: 'destructionm',
      },
      {
        title: 'Exécuter la destruction finale après libération de SEAp C1',
        instruction: 'Une fois SEAp C1 ré-excité (ZAp rouge fixe), appuyez une dernière fois sur le bouton de l’itinéraire pour faire chuter EIt C1.',
        explanation: 'La sécurité d’approche est désormais levée : ReD + RBn + SEAp C1 commandent la chute définitive de EIt C1.',
        check: (s) => !s.eit1 && !s.zap1 && !s.fc1,
        recommendedLayer: 'destructionm',
      },
    ],
  },
  {
    id: 'discordance-aiguille',
    title: '05. Défaut Aiguille : Discordance (Di) & Annulation Transit',
    subtitle: 'Simuler une perte de contrôle de lames et l’acquittement de la sonnerie de sécurité.',
    difficulty: 'Avancé',
    steps: [
      {
        title: 'Provoquer une perte de contrôle de lame',
        instruction: 'Cliquez sur le témoin actif « KAg3G » ou « KAg3D » près de l’aiguille Ag3 pour simuler un obstacle entre lames.',
        explanation: 'La perte de contrôle empêche KAg3 de s’exciter : au bout de 6 secondes, le relais Di tombe.',
        check: (s) => !s.klmg || !s.klmd,
        recommendedLayer: 'controle',
      },
      {
        title: 'Attendre l’alarme Discordance (Di) après 6 s',
        instruction: 'Patientez 6 secondes (ou accélérez le temps) : le voyant Di passe au rouge et la sonnerie retentit.',
        explanation: 'Le poste signale immédiatement à l’aiguilleur que l’aiguille Ag3 n’est plus contrôlée en position.',
        check: (s) => !s.diag,
        recommendedLayer: 'controle',
      },
      {
        title: 'Acquitter la sonnerie avec « A SnDi »',
        instruction: 'Appuyez sur le bouton « A SnDi » sur le pupitre TCO pour couper la sonnerie (le voyant Di reste clignotant).',
        explanation: 'Le relais ASnDi coupe l’alarme sonore tout en maintenant l’indication visuelle clignotante tant que le défaut persiste.',
        check: (s) => !s.diag && s.asndiag,
        recommendedLayer: 'controle',
      },
    ],
  },
];
