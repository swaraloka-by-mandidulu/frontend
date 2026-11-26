import type { SoundSample } from "../types";

export interface PlayerHandlers {
  onProgress?: (current: number, duration: number) => void;
  onDuration?: (duration: number) => void;
  onEnded?: () => void;
  onError?: (message: string) => void;
}

let audio: HTMLAudioElement | null = null;
let handlers: PlayerHandlers = {};
let volume = 0.7;

function element(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;

    audio.addEventListener("loadedmetadata", () => {
      if (audio && Number.isFinite(audio.duration)) handlers.onDuration?.(audio.duration);
    });
    audio.addEventListener("timeupdate", () => {
      if (!audio) return;
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      handlers.onProgress?.(audio.currentTime, duration);
    });
    audio.addEventListener("ended", () => handlers.onEnded?.());
    audio.addEventListener("error", () => {
      handlers.onError?.("Preview audio tidak dapat diputar.");
    });
  }
  return audio;
}

/** Playback uses only Freesound `previews`, never `download`. */
export const audioPlayer = {
  async play(sample: SoundSample, next: PlayerHandlers) {
    const preview = sample.previews?.["preview-hq-mp3"] ?? sample.previews?.["preview-lq-mp3"];
    if (!preview) {
      next.onError?.("Sample ini tidak memiliki preview audio.");
      return;
    }

    handlers = next;
    const el = element();
    el.pause();
    el.src = preview;
    el.currentTime = 0;
    el.volume = volume;
    await el.play();
  },

  pause() {
    element().pause();
  },

  resume() {
    void element().play().catch(() => {
      handlers.onError?.("Preview audio tidak dapat dilanjutkan.");
    });
  },

  stop() {
    handlers = {};
    const el = element();
    el.pause();
    el.currentTime = 0;
    el.removeAttribute("src");
  },

  seek(seconds: number) {
    const el = element();
    if (Number.isFinite(el.duration)) {
      el.currentTime = Math.max(0, Math.min(seconds, el.duration));
    }
  },

  setVolume(value: number) {
    volume = value;
    if (audio) audio.volume = value;
  },
};
