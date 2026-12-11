class MelodicPreviewPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private activeId: string | null = null;

  private bgCtx: AudioContext | null = null;
  private bgTimer: number | null = null;
  private bgPlaying = false;
  private bgNoiseBuffer: AudioBuffer | null = null;

  play(trackId: string, notes: number[], bpm: number, onEnd: () => void) {
    this.stop();
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.activeId = trackId;

    const stepMs = Math.round((60 / Math.max(bpm, 60)) * 500);
    let idx = 0;

    const triggerNote = () => {
      if (!this.ctx || this.activeId !== trackId) return;
      if (idx >= notes.length * 2) {
        this.stop();
        onEnd();
        return;
      }
      const freq = notes[idx % notes.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepMs / 1000);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + stepMs / 1000 + 0.02);

      idx += 1;
    };

    triggerNote();
    this.timer = window.setInterval(triggerNote, stepMs);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.activeId = null;
  }

  // Festive, lively New Year melody (celesta bells + warm chords + sleigh-bell shimmer)
  startBgMusic() {
    if (this.bgPlaying || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    this.bgCtx = new AudioCtx();
    this.bgPlaying = true;

    // Pre-generate short noise buffer for soft sleigh-bell shimmer
    const sampleRate = this.bgCtx.sampleRate;
    const bufferLen = Math.floor(sampleRate * 0.08);
    const noiseBuffer = this.bgCtx.createBuffer(1, bufferLen, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.bgNoiseBuffer = noiseBuffer;

    const G4 = 392.0;
    const A4 = 440.0;
    const B4 = 493.88;
    const C5 = 523.25;
    const D5 = 587.33;
    const E5 = 659.25;
    const F5 = 698.46;
    const G5 = 783.99;

    const chordC = [261.63, 329.63, 392.0];
    const chordF = [174.61, 261.63, 349.23];
    const chordG = [196.0, 293.66, 392.0];
    const chordAm = [220.0, 261.63, 329.63];
    const chordDm = [293.66, 349.23, 440.0];

    type Step = {
      freq: number;
      beats: number;
      chord?: number[];
      sleigh?: boolean;
    };

    const song: Step[] = [
      // Phrase 1: Jingle Bells festive chorus
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 2, sleigh: true},
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 2, sleigh: true},
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: G5, beats: 1, sleigh: true},
      {freq: C5, beats: 1.5, sleigh: true},
      {freq: D5, beats: 0.5},
      {freq: E5, beats: 4, chord: chordC, sleigh: true},

      {freq: F5, beats: 1, chord: chordF, sleigh: true},
      {freq: F5, beats: 1, sleigh: true},
      {freq: F5, beats: 1.5, sleigh: true},
      {freq: F5, beats: 0.5},
      {freq: F5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 0.5},
      {freq: E5, beats: 0.5},
      {freq: E5, beats: 1, chord: chordDm, sleigh: true},
      {freq: D5, beats: 1, sleigh: true},
      {freq: D5, beats: 1, sleigh: true},
      {freq: E5, beats: 1},
      {freq: D5, beats: 2, chord: chordG, sleigh: true},
      {freq: G5, beats: 2, sleigh: true},

      // Phrase 2: Resolution
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 2, sleigh: true},
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 2, sleigh: true},
      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: G5, beats: 1, sleigh: true},
      {freq: C5, beats: 1.5, sleigh: true},
      {freq: D5, beats: 0.5},
      {freq: E5, beats: 4, chord: chordC, sleigh: true},

      {freq: F5, beats: 1, chord: chordF, sleigh: true},
      {freq: F5, beats: 1, sleigh: true},
      {freq: F5, beats: 1.5, sleigh: true},
      {freq: F5, beats: 0.5},
      {freq: F5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 1, sleigh: true},
      {freq: E5, beats: 0.5},
      {freq: E5, beats: 0.5},
      {freq: G5, beats: 1, chord: chordG, sleigh: true},
      {freq: G5, beats: 1, sleigh: true},
      {freq: F5, beats: 1, sleigh: true},
      {freq: D5, beats: 1},
      {freq: C5, beats: 4, chord: chordC, sleigh: true},

      // Phrase 3: Happy New Year cheer bridge
      {freq: G4, beats: 1, chord: chordG, sleigh: true},
      {freq: C5, beats: 1, chord: chordC, sleigh: true},
      {freq: C5, beats: 0.5},
      {freq: D5, beats: 0.5},
      {freq: C5, beats: 0.5, sleigh: true},
      {freq: B4, beats: 0.5},
      {freq: A4, beats: 1, chord: chordAm, sleigh: true},
      {freq: A4, beats: 1, sleigh: true},
      {freq: A4, beats: 1},

      {freq: D5, beats: 1, chord: chordDm, sleigh: true},
      {freq: D5, beats: 0.5},
      {freq: E5, beats: 0.5},
      {freq: D5, beats: 0.5, sleigh: true},
      {freq: C5, beats: 0.5},
      {freq: B4, beats: 1, chord: chordG, sleigh: true},
      {freq: G4, beats: 1, sleigh: true},
      {freq: G4, beats: 1},

      {freq: E5, beats: 1, chord: chordC, sleigh: true},
      {freq: E5, beats: 0.5},
      {freq: F5, beats: 0.5},
      {freq: E5, beats: 0.5, sleigh: true},
      {freq: D5, beats: 0.5},
      {freq: C5, beats: 1, chord: chordAm, sleigh: true},
      {freq: A4, beats: 1, sleigh: true},
      {freq: G4, beats: 0.5},
      {freq: G4, beats: 0.5},

      {freq: A4, beats: 1, chord: chordF, sleigh: true},
      {freq: D5, beats: 1, chord: chordG, sleigh: true},
      {freq: B4, beats: 1},
      {freq: C5, beats: 3, chord: chordC, sleigh: true},
    ];

    const beatMs = 265;
    let stepIdx = 0;

    const triggerBellNote = (freq: number, durSec: number) => {
      if (!this.bgCtx) return;
      const now = this.bgCtx.currentTime;

      // Primary celesta bell tone
      const osc = this.bgCtx.createOscillator();
      const gain = this.bgCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(durSec, 0.25));

      osc.connect(gain);
      gain.connect(this.bgCtx.destination);
      osc.start(now);
      osc.stop(now + Math.max(durSec, 0.25) + 0.03);

      // Sparkling bell overtone (2x octave shimmer)
      const shimmer = this.bgCtx.createOscillator();
      const shimmerGain = this.bgCtx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(freq * 2, now);

      shimmerGain.gain.setValueAtTime(0.0005, now);
      shimmerGain.gain.linearRampToValueAtTime(0.028, now + 0.015);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0005, now + Math.min(durSec * 0.7, 0.45));

      shimmer.connect(shimmerGain);
      shimmerGain.connect(this.bgCtx.destination);
      shimmer.start(now);
      shimmer.stop(now + Math.min(durSec * 0.7, 0.45) + 0.02);
    };

    const triggerWarmChord = (notes: number[], durSec: number) => {
      if (!this.bgCtx) return;
      const now = this.bgCtx.currentTime;
      notes.forEach((f) => {
        if (!this.bgCtx) return;
        const osc = this.bgCtx.createOscillator();
        const gain = this.bgCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.042, now + 0.12);
        gain.gain.linearRampToValueAtTime(0.001, now + durSec);

        osc.connect(gain);
        gain.connect(this.bgCtx.destination);
        osc.start(now);
        osc.stop(now + durSec + 0.04);
      });
    };

    const triggerSleighShimmer = () => {
      if (!this.bgCtx || !this.bgNoiseBuffer) return;
      const now = this.bgCtx.currentTime;
      const src = this.bgCtx.createBufferSource();
      src.buffer = this.bgNoiseBuffer;

      const filter = this.bgCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(7500, now);
      filter.Q.setValueAtTime(3.0, now);

      const gain = this.bgCtx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.075);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgCtx.destination);
      src.start(now);
      src.stop(now + 0.08);
    };

    const scheduleNext = () => {
      if (!this.bgCtx || !this.bgPlaying) return;
      if (this.bgCtx.state === 'suspended') {
        void this.bgCtx.resume();
      }

      const step = song[stepIdx % song.length];
      stepIdx += 1;

      const stepMs = Math.round(step.beats * beatMs);
      const durSec = stepMs / 1000;

      triggerBellNote(step.freq, durSec * 1.15);
      if (step.chord) {
        triggerWarmChord(step.chord, Math.max(durSec, 1.0));
      }
      if (step.sleigh) {
        triggerSleighShimmer();
      }

      this.bgTimer = window.setTimeout(scheduleNext, stepMs);
    };

    scheduleNext();
  }

  stopBgMusic() {
    this.bgPlaying = false;
    if (this.bgTimer !== null) {
      window.clearTimeout(this.bgTimer);
      this.bgTimer = null;
    }
    if (this.bgCtx) {
      void this.bgCtx.close();
      this.bgCtx = null;
    }
    this.bgNoiseBuffer = null;
  }

  isBgPlaying() {
    return this.bgPlaying;
  }

  getActiveId() {
    return this.activeId;
  }
}

export const audioPlayer = new MelodicPreviewPlayer();
