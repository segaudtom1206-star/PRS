/**
 * Synthesized Web Audio sound effects for the SNCF PRS relay room:
 * - Crisp electromagnetic relay clack (montée / chute)
 * - Discordance bell (Di)
 * - Annulation de transit buzzer (ATr)
 */
class PrsSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = false;
  private lastBellTime = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playRelayClack(energized: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(energized ? 1350 : 920, now);
    osc.frequency.exponentialRampToValueAtTime(energized ? 260 : 180, now + 0.028);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(energized ? 1800 : 1100, now);
    filter.Q.setValueAtTime(2.5, now);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playAlarmBell(type: 'di' | 'atr'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (now - this.lastBellTime < 0.45) return;
    this.lastBellTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === 'di' ? 'sine' : 'square';
    osc.frequency.setValueAtTime(type === 'di' ? 880 : 640, now);
    if (type === 'di') {
      osc.frequency.setValueAtTime(1174, now + 0.09);
    }

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }
}

export const soundEngine = new PrsSoundEngine();
