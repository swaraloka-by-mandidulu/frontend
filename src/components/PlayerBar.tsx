import type { SoundSample } from "../types";
import { Icon } from "./Icon";

interface PlayerBarProps {
  sample: SoundSample | null;
  isPaused: boolean;
  progress: number;
  duration: number;
  volume: number;
  notice?: string | null;
  onTogglePlay: () => void;
  onStop: () => void;
  onSeek: (seconds: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (value: number) => void;
}

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function PlayerBar({
  sample,
  isPaused,
  progress,
  duration,
  volume,
  notice,
  onTogglePlay,
  onStop,
  onSeek,
  onNext,
  onPrev,
  onVolumeChange,
}: PlayerBarProps) {
  const percent = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;
  const fill = `linear-gradient(to right, var(--color-amber) ${percent}%, var(--color-line) ${percent}%)`;
  const volumeFill = `linear-gradient(to right, var(--color-amber) ${volume * 100}%, var(--color-line) ${volume * 100}%)`;

  return (
    <div className="player-enter fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3 sm:w-56 lg:w-64">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-amber">
            <Icon name="wave" className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-cream">
              {sample ? `“${sample.name}”` : "Belum ada sample diputar"}
            </p>
            <p className="truncate text-[10px] text-muted">
              {notice
                ? notice
                : sample
                  ? `oleh ${sample.username} · ${sample.license}`
                  : "Pilih instrumen, lalu klik play"}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={onPrev}
              disabled={!sample}
              aria-label="Sample sebelumnya"
              className="hidden text-muted transition hover:text-cream disabled:opacity-30 sm:block"
            >
              <Icon name="skip-back" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={!sample}
              aria-label={isPaused ? "Lanjutkan" : "Jeda"}
              className="grid h-9 w-9 place-items-center rounded-full bg-amber text-ink transition hover:bg-amber-soft disabled:opacity-40"
            >
              <Icon name={isPaused ? "play" : "pause"} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!sample}
              aria-label="Sample berikutnya"
              className="hidden text-muted transition hover:text-cream disabled:opacity-30 sm:block"
            >
              <Icon name="skip-forward" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onStop}
              disabled={!sample}
              aria-label="Hentikan"
              className="ml-1 text-muted transition hover:text-amber disabled:opacity-30"
            >
              <Icon name="stop" className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex w-full max-w-2xl items-center gap-2">
            <span className="w-8 text-right font-mono text-[10px] text-muted">{formatTime(progress)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(duration, 0.1)}
              step={0.01}
              value={Math.min(progress, duration)}
              disabled={!sample || duration <= 0}
              onChange={(event) => onSeek(Number(event.target.value))}
              aria-label="Posisi playback"
              className="range-input w-full disabled:opacity-40"
              style={{ backgroundImage: fill }}
            />
            <span className="w-8 font-mono text-[10px] text-muted">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden w-44 items-center justify-end gap-2 sm:flex">
          <button
            type="button"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 0.7)}
            aria-label={volume > 0 ? "Bisukan" : "Nyalakan suara"}
            className="text-muted transition hover:text-cream"
          >
            <Icon name={volume > 0 ? "volume" : "mute"} className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => onVolumeChange(Number(event.target.value))}
            aria-label="Volume"
            className="range-input w-24"
            style={{ backgroundImage: volumeFill }}
          />
          <span className="rounded-md border border-line px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-muted">
            Preview
          </span>
        </div>
      </div>
    </div>
  );
}
