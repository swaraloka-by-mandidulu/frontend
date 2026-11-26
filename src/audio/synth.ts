import type { Sample, SynthPreset } from "../types";

interface PlaybackHandlers {
  onProgress: (elapsed: number, duration: number) => void;
  onEnded: () => void;
}

const NOTE_OFFSET: Record<string, number> = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  A: 9,
  "A#": 10,
  B: 11,
};

function freq(key: string, steps = 0): number {
  const midi = 48 + (NOTE_OFFSET[key] ?? 9) + steps;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let activeNodes: AudioScheduledSourceNode[] = [];
let rafId = 0;
let startedAt = 0;
let loopDuration = 0;
let skipUntil = 0;
let handlers: PlaybackHandlers | null = null;

function context(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
  }
  return ctx;
}

function getNoise(ac: AudioContext): AudioBuffer {
  if (!noiseBuffer) {
    noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return noiseBuffer;
}

function track(node: AudioScheduledSourceNode, start: number, end: number) {
  node.start(start);
  node.stop(end);
  activeNodes.push(node);
}

function tone(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  frequency: number,
  duration: number,
  gain: number,
  type: OscillatorType = "sine",
  attack = 0.005,
) {
  if (time < skipUntil) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, time);
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), time + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(amp);
  amp.connect(dest);
  track(osc, time, time + duration + 0.03);
}

function metal(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  frequency: number,
  duration: number,
  gain: number,
  ratio = 1.41,
  index = 2.4,
) {
  if (time < skipUntil) return;
  const carrier = ac.createOscillator();
  const modulator = ac.createOscillator();
  const modGain = ac.createGain();
  const amp = ac.createGain();

  carrier.type = "sine";
  modulator.type = "sine";
  modulator.frequency.setValueAtTime(frequency * ratio, time);
  modGain.gain.setValueAtTime(frequency * index, time);
  modulator.connect(modGain);
  modGain.connect(carrier.frequency);

  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), time + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  carrier.connect(amp);
  amp.connect(dest);
  track(modulator, time, time + duration + 0.03);
  track(carrier, time, time + duration + 0.03);
}

function pluck(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  frequency: number,
  duration: number,
  gain: number,
  brightness = 1800,
) {
  if (time < skipUntil) return;
  const osc = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const amp = ac.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency, time);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(brightness, time);
  filter.frequency.exponentialRampToValueAtTime(Math.max(brightness * 0.25, 200), time + duration);
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), time + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(amp);
  amp.connect(dest);
  track(osc, time, time + duration + 0.03);
}

function flute(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  frequency: number,
  duration: number,
  gain: number,
) {
  if (time < skipUntil) return;
  const osc = ac.createOscillator();
  const vibrato = ac.createOscillator();
  const vibratoGain = ac.createGain();
  const amp = ac.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency, time);
  vibrato.frequency.setValueAtTime(5.2, time);
  vibratoGain.gain.setValueAtTime(frequency * 0.01, time);
  vibrato.connect(vibratoGain);
  vibratoGain.connect(osc.frequency);

  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), time + 0.09);
  amp.gain.setValueAtTime(Math.max(gain, 0.0002), time + duration * 0.7);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(amp);
  amp.connect(dest);
  track(vibrato, time, time + duration + 0.03);
  track(osc, time, time + duration + 0.03);
}

function tremoloTone(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  frequency: number,
  duration: number,
  gain: number,
) {
  if (time < skipUntil) return;
  const osc = ac.createOscillator();
  const partner = ac.createOscillator();
  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  const amp = ac.createGain();

  osc.type = "triangle";
  partner.type = "sine";
  osc.frequency.setValueAtTime(frequency, time);
  partner.frequency.setValueAtTime(frequency * 2.01, time);
  lfo.frequency.setValueAtTime(6.5, time);
  lfoGain.gain.setValueAtTime(gain * 0.55, time);
  lfo.connect(lfoGain);
  lfoGain.connect(amp.gain);

  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), time + 0.05);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(amp);
  partner.connect(amp);
  amp.connect(dest);
  track(lfo, time, time + duration + 0.03);
  track(osc, time, time + duration + 0.03);
  track(partner, time, time + duration + 0.03);
}

function drum(
  ac: AudioContext,
  dest: AudioNode,
  time: number,
  duration: number,
  gain: number,
  low: boolean,
  wood = false,
) {
  if (time < skipUntil) return;
  const osc = ac.createOscillator();
  const oscGain = ac.createGain();
  const noise = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const noiseGain = ac.createGain();

  osc.type = wood ? "square" : "sine";
  const top = low ? 165 : 320;
  const bottom = low ? 58 : 140;
  osc.frequency.setValueAtTime(top, time);
  osc.frequency.exponentialRampToValueAtTime(bottom, time + duration * 0.7);
  oscGain.gain.setValueAtTime(Math.max(gain, 0.0002), time);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  noise.buffer = getNoise(ac);
  filter.type = low ? "lowpass" : "highpass";
  filter.frequency.setValueAtTime(low ? 900 : 2600, time);
  noiseGain.gain.setValueAtTime(gain * (low ? 0.35 : 0.7), time);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(duration, 0.09));

  osc.connect(oscGain);
  oscGain.connect(dest);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  track(osc, time, time + duration + 0.03);
  track(noise, time, time + duration + 0.03);
}

function schedule(
  preset: SynthPreset,
  key: string,
  start: number,
  beat: number,
  beats: number,
  dest: AudioNode,
) {
  const ac = context();
  const at = (step: number) => start + step * beat;
  const root = key === "-" ? "A" : key;

  switch (preset) {
    case "bonang": {
      const notes = [0, 7, 4, 9, 7, 4, 2, 0];
      for (let i = 0; i < beats; i += 1) {
        metal(ac, dest, at(i), freq(root, notes[i % 8]), beat * 1.5, 0.13);
        metal(ac, dest, at(i + 0.5), freq(root, notes[(i + 2) % 8] + 12), beat * 0.55, 0.045);
      }
      break;
    }
    case "saron": {
      const notes = [0, 2, 4, 7, 4, 2, 0, -3];
      for (let i = 0; i < beats * 2; i += 1) {
        metal(ac, dest, at(i / 2), freq(root, notes[i % 8] + 12), beat * 0.75, 0.09, 2.1, 1.8);
      }
      break;
    }
    case "gender": {
      const notes = [0, 2, 4, 7, 6, 4, 2, 0];
      for (let i = 0; i < beats / 2; i += 1) {
        metal(ac, dest, at(i * 2), freq(root, notes[i % 8]), beat * 1.9, 0.1, 1.8, 1.1);
        metal(ac, dest, at(i * 2 + 1), freq(root, notes[(i + 1) % 8] + 12), beat * 0.9, 0.035, 1.8, 1.1);
      }
      break;
    }
    case "gong": {
      tone(ac, dest, start, freq("A", -24), Math.min(loopDuration, 6), 0.28, "sine", 0.03);
      metal(ac, dest, start, freq("A", -12), Math.min(loopDuration, 5.5), 0.12, 1.01, 0.9);
      break;
    }
    case "angklung": {
      const chords = [
        [0, 4, 7],
        [5, 9, 12],
        [2, 5, 9],
        [7, 11, 14],
      ];
      for (let i = 0; i < Math.ceil(beats / 2); i += 1) {
        chords[i % 4].forEach((step, index) => {
          tremoloTone(ac, dest, at(i * 2), freq(root, step), beat * 1.85, 0.075 - index * 0.012);
        });
      }
      break;
    }
    case "suling": {
      const steps = [0, 2, 4, 7, 4, 2, 0, -3, 0, 2, 5, 4];
      const positions = [0, 1.5, 3, 4.5, 6, 7.5];
      for (let i = 0; i < Math.min(positions.length, beats); i += 1) {
        flute(ac, dest, at(positions[i]), freq(root, steps[i] + 12), beat * 1.35, 0.14);
      }
      break;
    }
    case "kendang": {
      for (let i = 0; i < beats; i += 1) {
        drum(ac, dest, at(i), beat * 0.55, 0.24, true);
        drum(ac, dest, at(i + 0.5), beat * 0.3, 0.12, false);
        if (i % 2 === 1) drum(ac, dest, at(i + 0.75), beat * 0.2, 0.08, false);
      }
      break;
    }
    case "ukulele": {
      const chords = [
        [0, 4, 7, 12],
        [5, 9, 12, 17],
        [7, 11, 14, 19],
        [2, 5, 9, 14],
      ];
      for (let i = 0; i < beats; i += 1) {
        chords[i % 4].forEach((step, index) => {
          pluck(ac, dest, at(i + index * 0.035), freq(root, step), beat * 1.2, 0.075, 2600);
        });
      }
      break;
    }
    case "cak": {
      for (let i = 0; i < beats; i += 1) {
        drum(ac, dest, at(i), beat * 0.3, 0.13, false, true);
        drum(ac, dest, at(i + 0.5), beat * 0.2, 0.09, false, true);
      }
      break;
    }
    case "talempong": {
      const notes = [0, 2, 4, 7, 9, 7, 4, 2];
      for (let i = 0; i < beats * 2; i += 1) {
        metal(ac, dest, at(i / 2), freq(root, notes[i % 8] + 12), beat * 0.8, 0.085, 1.7, 2.2);
      }
      break;
    }
    case "sasando": {
      const steps = [0, 4, 7, 12, 7, 4, 9, 12];
      for (let i = 0; i < beats * 2; i += 1) {
        pluck(ac, dest, at(i / 2), freq(root, steps[i % 8] + 12), beat * 0.95, 0.075, 4200);
      }
      break;
    }
    case "kecapi": {
      const steps = [0, 4, 7, 11, 7, 4, 2, 0];
      for (let i = 0; i < beats; i += 1) {
        pluck(ac, dest, at(i), freq(root, steps[i % 8]), beat * 1.6, 0.1, 1700);
        if (i % 2 === 0) pluck(ac, dest, at(i + 0.5), freq(root, steps[(i + 2) % 8]), beat, 0.05, 1700);
      }
      break;
    }
    case "rebana": {
      for (let i = 0; i < beats; i += 1) {
        drum(ac, dest, at(i), beat * 0.55, 0.22, true);
        drum(ac, dest, at(i + 0.5), beat * 0.25, 0.1, false);
        if (i % 4 === 2) drum(ac, dest, at(i + 0.75), beat * 0.2, 0.08, false);
      }
      break;
    }
    case "tifa": {
      for (let i = 0; i < beats; i += 1) {
        drum(ac, dest, at(i), beat * 0.45, 0.26, true, true);
        drum(ac, dest, at(i + 0.5), beat * 0.3, 0.14, false, true);
        if (i % 2 === 0) drum(ac, dest, at(i + 0.75), beat * 0.2, 0.08, false, true);
      }
      break;
    }
    case "ensemble": {
      const notes = [0, 7, 4, 9, 7, 4, 2, 0];
      for (let i = 0; i < beats; i += 1) {
        metal(ac, dest, at(i), freq(root, notes[i % 8]), beat * 1.3, 0.075);
        metal(ac, dest, at(i / 2), freq(root, notes[i % 8] + 12), beat * 0.65, 0.045, 2.1, 1.8);
        drum(ac, dest, at(i), beat * 0.5, 0.15, true);
        drum(ac, dest, at(i + 0.5), beat * 0.25, 0.07, false);
      }
      metal(ac, dest, start, freq(root, -12), loopDuration, 0.075, 1.02, 1);
      break;
    }
  }
}

function stopNodes() {
  cancelAnimationFrame(rafId);
  activeNodes.forEach((node) => {
    try {
      node.stop();
    } catch {
      /* node yang sudah selesai tidak perlu dihentikan */
    }
  });
  activeNodes = [];
}

export const audioEngine = {
  play(sample: Sample, next: PlaybackHandlers, offset = 0) {
    const ac = context();
    if (ac.state === "suspended") void ac.resume();
    stopNodes();

    handlers = next;
    const beat = 60 / sample.bpm;
    const beats = Math.max(4, Math.round(sample.duration / beat));
    loopDuration = beats * beat;
    const start = ac.currentTime + 0.05;
    startedAt = start - offset;
    skipUntil = start + offset;

    schedule(sample.preset, sample.key, start, beat, beats, master!);

    const tick = () => {
      const elapsed = Math.max(0, Math.min(loopDuration, ac.currentTime - startedAt));
      handlers?.onProgress(elapsed, loopDuration);
      if (elapsed >= loopDuration) {
        handlers?.onEnded();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  },

  pause() {
    if (ctx?.state === "running") void ctx.suspend();
  },

  resume() {
    if (ctx?.state === "suspended") void ctx.resume();
  },

  stop() {
    stopNodes();
    handlers = null;
    startedAt = 0;
    loopDuration = 0;
    skipUntil = 0;
  },

  setVolume(value: number) {
    if (master) master.gain.value = value;
  },
};
