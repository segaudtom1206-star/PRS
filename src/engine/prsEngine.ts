import { PrsState, RelayEventLog, RELAY_CATALOG, SignalAspect } from './prsTypes';

export function createInitialPrsState(): PrsState {
  const base: PrsState = {
    simTime: 0,
    pulse: true,
    auxPulse: 0,

    brbnab: false,
    xrbnab: false,
    xxrbnab: false,
    brbnac: false,
    xrbnac: false,
    xxrbnac: false,
    brbnabp: false,
    xrbnabp: false,
    xxrbnabp: false,
    bnas: false,
    xbnas: false,
    xxbnas: false,
    bnatr: false,
    testag: false,
    testz: false,

    zap1: true,
    rv5: true,
    rv11: true,
    rv13: true,
    ca11: false,
    ca13: false,
    klmd: true,
    klmg: true,
    pd: true,
    fc1: true,

    rbnab: false,
    rbnac: false,
    rbnabp: false,
    rbnas: false,

    rec: false,
    red: false,
    citab: false,
    citac: false,
    ctpab: false,
    tpab: false,
    ritab: false,
    ritac: false,

    eit1: false,
    cag3: false, // Initial position Gauche (matches Flash frame_1)
    kag3d: false,
    kag3g: true,
    tr5i: true,
    kit1: false,

    pd1: true,
    kpd1: false,
    kpg1: false,

    seap1: true,
    cleap1: false,
    aleap1: false,
    mn1h: false,
    mn1b: true,
    mnProgress: 0,
    mnDirection: 'idle',

    atr5: false,
    diag: true,
    asndiag: false,

    auxpd: -6,
    auxpd1: -5,
    auxkpg: -5,
    auxkagd: 0,
    auxkagg: -5,
    auxdiag: 0,
    auxatr: -11,

    exkpg: false,
    breakpoints: {
      citCtp: false,
      cag: false,
      eitO: false,
      rit: false,
      eitF: false,
    },

    tco: {
      sdiBell: false,
      satrBell: false,
      vfc1: false,
      vagg: false,
      vagd: false,
      vkit: true,
      vjzap: true,
      vrzap: false,
      vrcz: false,
      vrdz: false,
      vrgz: false,
      vjcz: false,
      vjdz: false,
      vjgz: false,
      vdiag: false,
      vatr: false,
      vac: false,
      vab: false,
      vabp: false,
    },

    signalC1: {
      aspect: 'C',
      label: 'Carré (Arrêt absolu)',
      indicc: true,
      indics: true,
      indica: false,
      indicvl: false,
      indirr1: false,
      indirr2: false,
    },

    train: {
      active: false,
      position: -140,
      length: 130,
      speed: 0,
      targetSpeed: 85,
      branch: null,
      status: 'idle',
    },
  };

  return computeDerivedVisuals(base);
}

/**
 * Computes TCO lamp states and SNCF C1 signal aspects directly from relay states.
 * Faithful to Frame 2 lines 128–145 & 425–438.
 */
function computeDerivedVisuals(s: PrsState): PrsState {
  const ca = (s.cag3 && s.ca11) || (!s.cag3 && s.ca13);
  const cs = s.rv5 && ((s.cag3 && s.rv11) || (!s.cag3 && s.rv13));

  const indicc = !s.kit1;
  const indics = !s.kit1 || !cs;
  const indica = s.kit1 && cs && !ca;
  const indicvl = s.kit1 && cs && ca && s.cag3;
  const indirr1 = s.kit1 && cs && !s.cag3;
  const indirr2 = s.kit1 && cs && !s.cag3;

  let aspect: SignalAspect = 'C';
  let label = 'Carré (Arrêt absolu)';
  if (indicc && indics) {
    aspect = 'C';
    label = 'Carré (Arrêt absolu)';
  } else if (!indicc && indics) {
    aspect = 'S';
    label = 'Sémaphore (Canton occupé)';
  } else if (indirr1 && indica) {
    aspect = 'RR30_A';
    label = 'Ralentissement 30 + Avertissement';
  } else if (indirr1) {
    aspect = 'RR30';
    label = 'Ralentissement 30 (Voie déviée)';
  } else if (indica) {
    aspect = 'A';
    label = 'Avertissement (Signal aval fermé)';
  } else if (indicvl) {
    aspect = 'VL';
    label = 'Voie Libre (Marche normale)';
  }

  return {
    ...s,
    tco: {
      sdiBell: !s.diag && !s.asndiag,
      satrBell: s.atr5 && !s.bnatr,
      vfc1: !s.fc1,
      vagg: s.testag && s.kag3g,
      vagd: s.testag && s.kag3d,
      vkit: !s.kit1,
      vjzap: s.zap1,
      vrzap: !s.zap1 && (!s.seap1 || (s.seap1 && (!s.eit1 || (s.eit1 && s.pulse)))),
      vrcz: !s.rv5,
      vrdz: !s.rv5 && s.cag3,
      vrgz: !s.rv5 && !s.cag3,
      vjcz: s.rv5 && (!s.tr5i || (s.tr5i && s.testz)),
      vjdz: s.rv5 && (!s.tr5i || (s.tr5i && s.testz)) && s.cag3,
      vjgz: s.rv5 && (!s.tr5i || (s.tr5i && s.testz)) && !s.cag3,
      vdiag: !s.diag && (!s.asndiag || (s.asndiag && s.pulse)),
      vatr: s.atr5 && !s.bnatr,
      vac: s.ritac || (!s.ritac && s.citac && s.pulse),
      vab: !s.tpab && (s.ritab || (!s.ritab && s.citab && s.pulse)),
      vabp:
        (!s.tpab && s.ctpab && s.pulse) ||
        (s.tpab && (s.ritab || (!s.ritab && s.citab && s.pulse))),
    },
    signalC1: {
      aspect,
      label,
      indicc,
      indics,
      indica,
      indicvl,
      indirr1,
      indirr2,
    },
  };
}

/**
 * Track Geometry constants for automated train simulation (0..1000 coordinate space):
 * - ZApC1 (Zone d'approche) : [40, 320]
 * - Signal C1 stop point    : 310 (front of train stops at 298 if C1 is C or S)
 * - Pédale DA1              : [335, 365]
 * - Zone d'aiguille Z5      : [370, 610]
 * - Aiguille Ag3 point      : 455 (locks branch B if cag3 else C)
 * - Zone aval Z11 / Z13     : [615, 920]
 * - Exit off-screen         : > 1060
 */
function stepTrain(s: PrsState, dt: number): PrsState {
  if (!s.train.active) return s;

  const t = { ...s.train };
  const front = t.position;
  const rear = t.position - t.length;

  // Determine if C1 allows passage
  const c1Closed = s.signalC1.aspect === 'C' || s.signalC1.aspect === 'S';
  const stopLine = 296;
  const distToSignal = stopLine - front;

  // Determine target speed
  let desiredSpeed = t.targetSpeed;
  if (c1Closed && front <= stopLine + 8 && front >= 40) {
    if (distToSignal <= 4) {
      desiredSpeed = 0;
      t.status = 'stopped_signal';
    } else if (distToSignal < 130) {
      desiredSpeed = Math.max(12, (distToSignal / 130) * t.targetSpeed);
      t.status = 'approaching';
    }
  } else if (front < 330) {
    t.status = 'approaching';
    if (s.signalC1.aspect === 'RR30' || s.signalC1.aspect === 'RR30_A' || s.signalC1.aspect === 'A') {
      desiredSpeed = Math.min(t.targetSpeed, 62);
    }
  } else if (front >= 330 && rear < 610) {
    t.status = 'crossing';
    if (t.branch === 'C') {
      desiredSpeed = Math.min(t.targetSpeed, 60);
    }
  } else {
    t.status = 'clearing';
  }

  // Smooth acceleration / braking
  const accel = desiredSpeed > t.speed ? 65 : 140;
  if (t.speed < desiredSpeed) {
    t.speed = Math.min(desiredSpeed, t.speed + accel * dt);
  } else {
    t.speed = Math.max(desiredSpeed, t.speed - accel * dt);
  }

  const nextFront = t.position + t.speed * dt;
  t.position = nextFront;

  // Lock switch branch when front reaches switch toe (450)
  if (t.branch === null && nextFront >= 445) {
    t.branch = s.cag3 ? 'B' : 'C';
  }

  const nextRear = nextFront - t.length;

  // Track circuit occupancy from train axles [nextRear, nextFront]
  const overlaps = (a: number, b: number) => nextFront >= a && nextRear <= b;

  const zap1 = !overlaps(40, 325);
  const pd = !overlaps(332, 368);
  const rv5 = !overlaps(365, 610);
  const rv11 = t.branch === 'B' ? !overlaps(612, 920) : s.rv11;
  const rv13 = t.branch === 'C' ? !overlaps(612, 920) : s.rv13;

  // Deactivate train once completely clear of track
  if (nextRear > 960) {
    return {
      ...s,
      zap1: true,
      pd: true,
      rv5: true,
      rv11: t.branch === 'B' ? true : s.rv11,
      rv13: t.branch === 'C' ? true : s.rv13,
      train: {
        ...t,
        active: false,
        position: -140,
        speed: 0,
        branch: null,
        status: 'idle',
      },
    };
  }

  return {
    ...s,
    zap1,
    pd,
    rv5,
    rv11,
    rv13,
    train: t,
  };
}

/**
 * Advances the PRS relay network by `dt` seconds.
 * Direct, 100% faithful port of Frame 2 ActionScript relay equations.
 */
export function stepPrsState(
  prev: PrsState,
  dt: number,
  logCounterRef?: { current: number }
): { next: PrsState; events: RelayEventLog[] } {
  // 1. Step automated train first (may update zap1, pd, rv5, rv11, rv13)
  const s = stepTrain(prev, dt);

  const simTime = s.simTime + dt;
  const T = simTime;

  // 400ms clock pulse (Frame 2 lines 33–37)
  let auxPulse = s.auxPulse;
  let pulse = s.pulse;
  if (simTime - auxPulse >= 0.4) {
    auxPulse = simTime;
    pulse = !pulse;
  }

  // Push-button repeaters (Frame 2 lines 38–41)
  const rbnabp = s.xrbnabp || s.xxrbnabp || s.brbnabp;
  const rbnab = s.xrbnab || s.xxrbnab || s.brbnab;
  const rbnac = s.xrbnac || s.xxrbnac || s.brbnac;
  const rbnas = s.xbnas || s.xxbnas || s.bnas;

  // Pedal Pd1 & KPd1 timers (Frame 2 lines 42–51)
  let auxpd = s.auxpd;
  if (!s.pd) {
    auxpd = T;
  }
  const pd1 = T - auxpd > 5;

  let auxpd1 = s.auxpd1;
  if (pd1) {
    auxpd1 = T;
  }
  const kpd1 = !pd1 && T - auxpd1 < 2;

  // KPg1 timer (Frame 2 lines 52–56 & line 125)
  const auxkpg1Cond = !s.exkpg
    ? !s.rv5 && (kpd1 || (s.kpg1 && s.eit1))
    : (!s.rv5 && kpd1) || (s.kpg1 && s.eit1 && (!s.tpab || !s.ritab));

  let auxkpg = s.auxkpg;
  if (auxkpg1Cond) {
    auxkpg = T;
  }
  const kpg1 = T - auxkpg < 1;

  // Discordance aiguille Di timer (Frame 2 lines 57–61)
  let auxdiag = s.auxdiag;
  if (s.kag3d || s.kag3g) {
    auxdiag = T;
  }
  const diag = T - auxdiag < 6;

  // Minuterie 20s Mn LEAp & ALEAp1 (Frame 2 lines 62–85)
  let mnProgress = s.mnProgress;
  let mnDirection: 'idle' | 'winding' | 'unwinding' = 'idle';
  const winding = s.cleap1 && !s.aleap1;
  if (winding) {
    mnProgress = Math.min(20, mnProgress + dt);
    mnDirection = 'winding';
  } else if (mnProgress > 0) {
    // Mechanical spring return to zero (unwinds smoothly over 6s or 1:1; 20s up, 6s return keeps authentic feel without tedium while respecting mn1b)
    mnProgress = Math.max(0, mnProgress - dt * 2.5);
    mnDirection = mnProgress > 0 ? 'unwinding' : 'idle';
  }

  const mn1h = mnProgress >= 20;
  const mn1b = mnProgress <= 0.01;
  const aleap1 = s.cleap1 && (s.aleap1 || mn1h);

  // ATr5 timer (10s) (Frame 2 lines 86–90)
  let auxatr = s.auxatr;
  if (s.bnatr) {
    auxatr = T;
  }
  const atr5 = T - auxatr < 10;

  // Breakpoints mapping
  const pacommande = !s.breakpoints.eitO;
  const pacit = s.breakpoints.citCtp;
  const pacag = s.breakpoints.cag;
  const parit = s.breakpoints.rit;
  const paferme = s.breakpoints.eitF;

  // Snapshot previous ritab/ritac (Frame 2 lines 91–92)
  const ritac2 = s.ritac;
  const ritab2 = s.ritab;

  // EIt C1 excitation & release (Frame 2 lines 93–96)
  const xo = ((s.citab && s.cag3) || (s.citac && !s.cag3 && !s.citab)) && pacommande;
  let xf =
    (s.rv5 && kpg1 && !(s.ritab && s.tpab)) ||
    ((s.zap1 || (!s.zap1 && s.seap1)) &&
      ((rbnab && s.ritab) || (rbnac && s.ritac)) &&
      s.red);
  xf = xf && !paferme;
  const eit1 = (s.eit1 && (xo || !xf)) || (!xf && xo);

  // RIt AB & RIt AC (Frame 2 lines 97–100)
  const ritab = eit1 && s.cag3 && (s.ritab || s.citab) && !parit;
  const ritac = eit1 && !s.cag3 && (s.ritac || (s.citac && !s.citab)) && !parit;

  // CIt AC, CIt AB, CTP AB, TP AB (Frame 2 lines 101–107)
  const citac =
    !ritac2 && ((s.rec && rbnac) || (s.citac && !(rbnac && s.red))) && !pacit;
  const citab =
    !ritab2 &&
    ((s.rec && rbnab) || (s.citab && !(rbnab && s.red)) || (s.ctpab && s.tpab)) &&
    !pacit;
  const ctpab =
    !(s.tpab && (citab || ritab) || (!s.tpab && rbnabp && s.red)) &&
    (s.ctpab || (rbnabp && s.rec)) &&
    !pacit;
  const tpab =
    !(!ctpab && rbnabp && s.red) &&
    ((s.tpab && (ritab || citab)) || (ctpab && !citac));

  // ReC & ReD (Frame 2 lines 108–110)
  const anyBtn = rbnab || rbnabp || rbnac;
  const rec =
    (s.rec && anyBtn) ||
    (!s.red &&
      ((rbnab && !citab && !ritab) ||
        (rbnac && !citac && !ritac) ||
        (rbnabp && !ctpab && !tpab)));
  const red =
    (s.red && anyBtn) ||
    (!rec &&
      ((rbnab && (citab || ritab)) ||
        (rbnac && (citac || ritac)) ||
        (rbnabp && (ctpab || tpab))));

  // KIt C1 (Frame 2 line 111)
  const kit1 =
    eit1 &&
    s.fc1 &&
    (s.kag3g || s.kag3d) &&
    ((tpab && ritab) || (s.rv5 && !kpg1 && (ritab || ritac)));

  // CAg 3 & Tr 5 I (Frame 2 lines 112–114)
  const canMoveSwitch = (s.rv5 || atr5) && s.tr5i && !pacag;
  const cag3 =
    (s.cag3 && (!(canMoveSwitch && citac) || citab)) ||
    (!citac && canMoveSwitch && citab);
  const tr5i = !eit1 && (s.tr5i || s.rv5 || atr5);

  // Switch position controls KAg3D & KAg3G (4s travel time) (Frame 2 lines 115–124)
  let auxkagd = s.auxkagd;
  if (!cag3) {
    auxkagd = T;
  }
  let auxkagg = s.auxkagg;
  if (cag3) {
    auxkagg = T;
  }
  const kag3d = cag3 && T - auxkagd > 4 && s.klmd;
  const kag3g = !cag3 && T - auxkagg > 4 && s.klmg;

  // Approach locking SEAp1 & CLEAp1 (Frame 2 lines 126–127)
  const seap1 = !eit1 || (s.seap1 && !kit1) || (s.cleap1 && aleap1 && mn1b);
  const cleap1 =
    !s.fc1 &&
    ((s.cleap1 && eit1) ||
      (!s.zap1 && !seap1 && red && ((rbnab && ritab) || (rbnac && ritac))));

  // Silence discordance alarm (Frame 2 line 140)
  const asndiag = (!diag && s.asndiag) || rbnas;

  // Advance button 2-tick latches (Frame 2 lines 441–448)
  const xxrbnac = s.xrbnac;
  const xrbnac = false;
  const xxrbnab = s.xrbnab;
  const xrbnab = false;
  const xxrbnabp = s.xrbnabp;
  const xrbnabp = false;
  const xxbnas = s.xbnas;
  const xbnas = false;

  const updated: PrsState = computeDerivedVisuals({
    ...s,
    simTime,
    pulse,
    auxPulse,
    rbnab,
    rbnac,
    rbnabp,
    rbnas,
    rec,
    red,
    citab,
    citac,
    ctpab,
    tpab,
    ritab,
    ritac,
    eit1,
    cag3,
    kag3d,
    kag3g,
    tr5i,
    kit1,
    pd1,
    kpd1,
    kpg1,
    seap1,
    cleap1,
    aleap1,
    mn1h,
    mn1b,
    mnProgress,
    mnDirection,
    atr5,
    diag,
    asndiag,
    auxpd,
    auxpd1,
    auxkpg,
    auxkagd,
    auxkagg,
    auxdiag,
    auxatr,
    xxrbnac,
    xrbnac,
    xxrbnab,
    xrbnab,
    xxrbnabp,
    xrbnabp,
    xxbnas,
    xbnas,
  });

  // Collect state transition events for chronological oscillogram & relay sound
  const events: RelayEventLog[] = [];
  const trackedKeys: (keyof PrsState)[] = [
    'rec',
    'red',
    'citab',
    'citac',
    'ctpab',
    'tpab',
    'cag3',
    'kag3d',
    'kag3g',
    'eit1',
    'ritab',
    'ritac',
    'tr5i',
    'kit1',
    'pd1',
    'kpd1',
    'kpg1',
    'seap1',
    'cleap1',
    'aleap1',
    'atr5',
    'diag',
  ];

  for (const key of trackedKeys) {
    const oldVal = prev[key];
    const newVal = updated[key];
    if (typeof oldVal === 'boolean' && typeof newVal === 'boolean' && oldVal !== newVal) {
      const info = RELAY_CATALOG[key];
      const nextId = logCounterRef ? ++logCounterRef.current : Math.floor(Math.random() * 1e9);
      events.push({
        id: nextId,
        simTime,
        relay: info ? info.code : key === 'diag' ? 'Di' : String(key),
        label:
          key === 'cag3'
            ? newVal
              ? 'Commande vers Droite (B)'
              : 'Commande vers Gauche (C)'
            : key === 'diag'
              ? newVal
                ? 'Contrôle aiguille rétabli'
                : 'Alarme Discordance (Di)'
              : newVal
                ? 'Relais excité (Montée)'
                : 'Relais retombé (Chute)',
        from: oldVal,
        to: newVal,
        category: info ? info.chain : 'alarme',
      });
    }
  }

  return { next: updated, events };
}
