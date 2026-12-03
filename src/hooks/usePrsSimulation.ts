import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialPrsState, stepPrsState } from '../engine/prsEngine';
import { BreakpointsState, PrsState, RelayEventLog } from '../engine/prsTypes';
import { soundEngine } from '../engine/soundEngine';

export type TcoButtonKey = 'ab' | 'abp' | 'ac' | 'asndi' | 'atr' | 'testz' | 'testag';
export type TrackZoneKey = 'zap1' | 'rv5' | 'rv11' | 'rv13' | 'ca11' | 'ca13' | 'klmd' | 'klmg';

export interface PrsController {
  state: PrsState;
  events: RelayEventLog[];
  paused: boolean;
  simSpeed: 1 | 2 | 4;
  soundEnabled: boolean;
  setPaused: (v: boolean | ((prev: boolean) => boolean)) => void;
  setSimSpeed: (spd: 1 | 2 | 4) => void;
  setSoundEnabled: (v: boolean | ((prev: boolean) => boolean)) => void;
  stepOnce: () => void;
  reset: () => void;
  clearEvents: () => void;
  pressTco: (btn: TcoButtonKey) => void;
  releaseTco: (btn: TcoButtonKey) => void;
  pulseTco: (btn: TcoButtonKey) => void;
  toggleFc1: () => void;
  toggleTrack: (zone: TrackZoneKey) => void;
  pressPedal: () => void;
  releasePedal: () => void;
  pulsePedal: () => void;
  launchTrain: () => void;
  stopTrain: () => void;
  toggleBreakpoint: (bp: keyof BreakpointsState) => void;
  toggleExKpg: () => void;
}

/**
 * Decoupled PRS Simulation Controller Hook.
 * Keeps an authoritative ref outside React's state updater so StrictMode never
 * double-logs chronological events or double-triggers Web Audio relay clicks.
 */
export function usePrsSimulation(): PrsController {
  const stateRef = useRef<PrsState>(createInitialPrsState());
  const logCounterRef = useRef<number>(0);

  const [state, setState] = useState<PrsState>(() => stateRef.current);
  const [events, setEvents] = useState<RelayEventLog[]>([]);
  const [paused, setPaused] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 4>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  useEffect(() => {
    soundEngine.enabled = soundEnabled;
  }, [soundEnabled]);

  const commitState = useCallback((next: PrsState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const advanceBy = useCallback((dt: number) => {
    const { next, events: newEvents } = stepPrsState(stateRef.current, dt, logCounterRef);
    stateRef.current = next;
    setState(next);

    if (newEvents.length > 0) {
      setEvents((old) => [...newEvents.slice().reverse(), ...old].slice(0, 140));
      soundEngine.playRelayClack(newEvents[0].to);
    }
    if (next.tco.sdiBell) {
      soundEngine.playAlarmBell('di');
    } else if (next.tco.satrBell) {
      soundEngine.playAlarmBell('atr');
    }
  }, []);

  // Fixed-rate simulation loop (30 Hz) decoupled from React updater purity
  useEffect(() => {
    if (paused) return;
    const TICK_MS = 33;
    const id = window.setInterval(() => {
      advanceBy((TICK_MS / 1000) * simSpeed);
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [paused, simSpeed, advanceBy]);

  const stepOnce = useCallback(() => {
    advanceBy(0.25);
  }, [advanceBy]);

  const reset = useCallback(() => {
    const fresh = createInitialPrsState();
    stateRef.current = fresh;
    setState(fresh);
    setEvents([]);
    setPaused(false);
  }, []);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  const pressTco = useCallback(
    (btn: TcoButtonKey) => {
      const prev = stateRef.current;
      switch (btn) {
        case 'ab':
          commitState({ ...prev, brbnab: true });
          break;
        case 'abp':
          commitState({ ...prev, brbnabp: true });
          break;
        case 'ac':
          commitState({ ...prev, brbnac: true });
          break;
        case 'asndi':
          commitState({ ...prev, bnas: true });
          break;
        case 'atr':
          commitState({ ...prev, bnatr: true });
          break;
        case 'testz':
          commitState({ ...prev, testz: true });
          break;
        case 'testag':
          commitState({ ...prev, testag: true });
          break;
      }
    },
    [commitState]
  );

  const releaseTco = useCallback(
    (btn: TcoButtonKey) => {
      const prev = stateRef.current;
      switch (btn) {
        case 'ab':
          commitState({ ...prev, brbnab: false, xrbnab: true });
          break;
        case 'abp':
          commitState({ ...prev, brbnabp: false, xrbnabp: true });
          break;
        case 'ac':
          commitState({ ...prev, brbnac: false, xrbnac: true });
          break;
        case 'asndi':
          commitState({ ...prev, bnas: false, xbnas: true });
          break;
        case 'atr':
          commitState({ ...prev, bnatr: false });
          break;
        case 'testz':
          commitState({ ...prev, testz: false });
          break;
        case 'testag':
          commitState({ ...prev, testag: false });
          break;
      }
    },
    [commitState]
  );

  /** Single-shot keyboard or programmatic impulse (reliable 2-tick PRS latch) */
  const pulseTco = useCallback(
    (btn: TcoButtonKey) => {
      const prev = stateRef.current;
      if (btn === 'ab') commitState({ ...prev, xrbnab: true });
      else if (btn === 'abp') commitState({ ...prev, xrbnabp: true });
      else if (btn === 'ac') commitState({ ...prev, xrbnac: true });
      else if (btn === 'asndi') commitState({ ...prev, xbnas: true });
      else if (btn === 'atr') {
        commitState({ ...prev, bnatr: true });
        window.setTimeout(() => {
          commitState({ ...stateRef.current, bnatr: false });
        }, 180);
      }
    },
    [commitState]
  );

  const toggleFc1 = useCallback(() => {
    commitState({ ...stateRef.current, fc1: !stateRef.current.fc1 });
  }, [commitState]);

  const toggleTrack = useCallback(
    (zone: TrackZoneKey) => {
      const prev = stateRef.current;
      commitState({ ...prev, [zone]: !prev[zone] });
    },
    [commitState]
  );

  const pressPedal = useCallback(() => {
    commitState({ ...stateRef.current, pd: false });
  }, [commitState]);

  const releasePedal = useCallback(() => {
    commitState({ ...stateRef.current, pd: true });
  }, [commitState]);

  const pulsePedal = useCallback(() => {
    commitState({ ...stateRef.current, pd: false });
    window.setTimeout(() => {
      commitState({ ...stateRef.current, pd: true });
    }, 300);
  }, [commitState]);

  const launchTrain = useCallback(() => {
    commitState({
      ...stateRef.current,
      train: {
        active: true,
        position: 20,
        length: 130,
        speed: 55,
        targetSpeed: 88,
        branch: null,
        status: 'approaching',
      },
    });
  }, [commitState]);

  const stopTrain = useCallback(() => {
    const prev = stateRef.current;
    commitState({
      ...prev,
      zap1: true,
      pd: true,
      rv5: true,
      rv11: true,
      rv13: true,
      train: {
        ...prev.train,
        active: false,
        position: -140,
        speed: 0,
        branch: null,
        status: 'idle',
      },
    });
  }, [commitState]);

  const toggleBreakpoint = useCallback(
    (bp: keyof BreakpointsState) => {
      const prev = stateRef.current;
      commitState({
        ...prev,
        breakpoints: {
          ...prev.breakpoints,
          [bp]: !prev.breakpoints[bp],
        },
      });
    },
    [commitState]
  );

  const toggleExKpg = useCallback(() => {
    commitState({ ...stateRef.current, exkpg: !stateRef.current.exkpg });
  }, [commitState]);

  return {
    state,
    events,
    paused,
    simSpeed,
    soundEnabled,
    setPaused,
    setSimSpeed,
    setSoundEnabled,
    stepOnce,
    reset,
    clearEvents,
    pressTco,
    releaseTco,
    pulseTco,
    toggleFc1,
    toggleTrack,
    pressPedal,
    releasePedal,
    pulsePedal,
    launchTrain,
    stopTrain,
    toggleBreakpoint,
    toggleExKpg,
  };
}
