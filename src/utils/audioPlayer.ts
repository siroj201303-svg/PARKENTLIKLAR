class MelodicPreviewPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private activeId: string | null = null;

  private bgCtx: AudioContext | null = null;
  private bgTimer: number | null = null;
  private bgPlaying = false;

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
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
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

  // Soft, quiet ambient lo-fi background music loop
  startBgMusic() {
    if (this.bgPlaying || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    this.bgCtx = new AudioCtx();
    this.bgPlaying = true;

    // Gentle warm ambient chord progression (Am7 -> Fmaj7 -> Cmaj7 -> Em7)
    const chords = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 246.94, 293.66, 329.63],
    ];
    let chordIdx = 0;

    const playSoftChord = () => {
      if (!this.bgCtx || !this.bgPlaying) return;
      if (this.bgCtx.state === 'suspended') {
        void this.bgCtx.resume();
      }
      const now = this.bgCtx.currentTime;
      const chord = chords[chordIdx % chords.length];
      chordIdx += 1;

      chord.forEach((freq, i) => {
        if (!this.bgCtx) return;
        const osc = this.bgCtx.createOscillator();
        const gain = this.bgCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const startOffset = i * 0.08;
        // Very soft background volume (0.018) so it stays calm and subtle
        gain.gain.setValueAtTime(0.0005, now + startOffset);
        gain.gain.linearRampToValueAtTime(0.018, now + startOffset + 0.9);
        gain.gain.linearRampToValueAtTime(0.0005, now + startOffset + 3.4);

        osc.connect(gain);
        gain.connect(this.bgCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + 3.5);
      });
    };

    playSoftChord();
    this.bgTimer = window.setInterval(playSoftChord, 3400);
  }

  stopBgMusic() {
    this.bgPlaying = false;
    if (this.bgTimer !== null) {
      window.clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
    if (this.bgCtx) {
      void this.bgCtx.close();
      this.bgCtx = null;
    }
  }

  isBgPlaying() {
    return this.bgPlaying;
  }

  getActiveId() {
    return this.activeId;
  }
}

export const audioPlayer = new MelodicPreviewPlayer();
