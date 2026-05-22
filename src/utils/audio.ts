// Subtle Web Audio API Martial Audio Synthesizer

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playMartialBeep(type: "click" | "success" | "trumpet" | "fail") {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "success") {
      // Arpeggio of victory
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.06, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.3);
      });
    } else if (type === "trumpet") {
      // Soldier To Arms Trumpet motif in C Major
      const motif = [392.00, 523.25, 659.25, 523.25, 392.00, 523.25]; // G4, C5, E5, C5, G4, C5
      const durations = [0.15, 0.15, 0.15, 0.15, 0.15, 0.3];
      let timeOffset = 0;
      motif.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        // Emulate trumpet brass: sawtooth with lowpass filter
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + timeOffset);
        
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1500, now + timeOffset);
        
        gain.gain.setValueAtTime(0.08, now + timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + durations[idx] - 0.02);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + timeOffset);
        osc.stop(now + timeOffset + durations[idx]);
        timeOffset += durations[idx] + 0.02;
      });
    } else if (type === "fail") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.3);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (err) {
    console.warn("Audio Context playback not currently backed on current container interactions.", err);
  }
}

// Background Martial Cadence rhythm generator
let loopInterval: any = null;
export function startMarchLoop(volume: number = 0.05) {
  try {
    const ctx = getAudioContext();
    if (loopInterval) return;

    let beat = 0;
    loopInterval = setInterval(() => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const snareFilter = ctx.createBiquadFilter();

      // Synthesizing a mechanical military drum rhythm
      osc.type = "triangle";
      osc.frequency.setValueAtTime( beat % 4 === 0 ? 90 : 60, now );
      
      snareFilter.type = "bandpass";
      snareFilter.frequency.setValueAtTime(300, now);

      gain.gain.setValueAtTime(volume * (beat % 2 === 0 ? 1 : 0.6), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(snareFilter);
      snareFilter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
      beat++;
    }, 450); // 133 BPM march tempo
  } catch (err) {
    console.warn("Could not start background march synth.", err);
  }
}

export function stopMarchLoop() {
  if (loopInterval) {
    clearInterval(loopInterval);
    loopInterval = null;
  }
}
