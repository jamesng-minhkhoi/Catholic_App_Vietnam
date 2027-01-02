export type SpeechRate = 0.75 | 1 | 1.25 | 1.5;
export const speechRates: readonly SpeechRate[] = [0.75, 1, 1.25, 1.5];
export type SpeechUnit = { readonly label: string; readonly text: string };
export type SpeechState = { phase: 'idle' | 'loading' | 'playing' | 'paused' | 'failed' | 'noVoice'; index: number; reason?: string };
export type SpeechDriver = {
  voice(): Promise<string | null>;
  monitor(onInterrupted: (reason?: string) => void): Promise<boolean>;
  speak(text: string, voice: string, rate: number, done: () => void, failed: () => void): void;
  stop(): Promise<void>;
};

const idle: SpeechState = { phase: 'idle', index: 0 };
export class ReadAloudController {
  private generation = 0;
  private state: SpeechState = idle;
  private listener: ((state: SpeechState) => void) | undefined;
  private stopTail = Promise.resolve();
  private units: readonly SpeechUnit[] = [];
  private rate: SpeechRate = 1;
  constructor(private readonly driver: SpeechDriver) {}
  subscribe(listener: (state: SpeechState) => void) { this.listener = listener; listener(this.state); return () => { this.listener = undefined; }; }
  private show(next: SpeechState) { this.state = next; this.listener?.(next); }
  private invalidate() {
    const token = ++this.generation;
    this.stopTail = this.stopTail.catch(() => undefined).then(() => this.driver.stop());
    return { token, stopped: this.stopTail };
  }
  async start(units: readonly SpeechUnit[], rate: SpeechRate, index = 0) {
    if (!units.length || units.some(unit => !unit.text.trim()) || index < 0 || index >= units.length) return;
    this.units = units;
    this.rate = rate;
    const { token, stopped } = this.invalidate();
    this.show({ phase: 'loading', index });
    const starting = stopped.then(async () => {
      if (token !== this.generation) return;
      const voice = await this.driver.voice();
      if (token !== this.generation) return;
      if (!voice) { this.show({ phase: 'noVoice', index }); return; }
      const monitoring = await this.driver.monitor(reason => { if (token === this.generation) this.pause(reason ?? 'interrupted'); });
      if (token !== this.generation) return;
      if (!monitoring) { this.show({ phase: 'noVoice', index }); return; }
      this.play(token, voice, index);
    }).catch(() => { if (token === this.generation) this.show({ phase: 'failed', index }); });
    this.stopTail = starting;
    await starting;
  }
  private play(token: number, voice: string, index: number) {
    if (token !== this.generation) return;
    if (index >= this.units.length) { this.stop(); return; }
    this.show({ phase: 'playing', index });
    const failed = () => { if (token === this.generation) { this.invalidate(); this.show({ phase: 'failed', index }); } };
    let completed = false;
    try { this.driver.speak(this.units[index].text, voice, this.rate, () => {
      if (completed) return; completed = true; this.play(token, voice, index + 1);
    }, () => { if (completed) return; completed = true; failed(); }); } catch { failed(); }
  }
  pause(reason?: string) {
    if (this.state.phase !== 'playing' && this.state.phase !== 'loading') return;
    const index = this.state.index;
    this.invalidate();
    this.show({ phase: 'paused', index, reason });
  }
  resume(rate: SpeechRate = this.rate) { return this.start(this.units, rate, this.state.index); }
  changeRate(rate: SpeechRate) {
    this.rate = rate;
    if (this.state.phase === 'playing' || this.state.phase === 'loading') return this.resume(rate);
    return Promise.resolve();
  }
  stop() { this.invalidate(); this.show(idle); this.units = []; }
}
