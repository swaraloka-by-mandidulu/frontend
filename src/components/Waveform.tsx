import { useMemo } from "react";

interface WaveformProps {
  seed: string;
  bars?: number;
  progress?: number;
  active?: boolean;
  color?: string;
  idleColor?: string;
  className?: string;
}

function seededHeights(seed: string, bars: number) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Array.from({ length: bars }, (_, i) => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const noise = ((hash >>> 0) % 1000) / 1000;
    const envelope = 0.55 + 0.45 * Math.abs(Math.sin((i / bars) * Math.PI * 2.4));
    return Math.max(0.16, Math.min(1, (0.25 + noise * 0.75) * envelope));
  });
}

export function Waveform({
  seed,
  bars = 46,
  progress = 0,
  active = false,
  color = "#f0a93c",
  idleColor = "var(--wave-idle)",
  className = "",
}: WaveformProps) {
  const heights = useMemo(() => seededHeights(seed, bars), [seed, bars]);

  return (
    <div className={`flex h-full w-full items-end gap-[2px] ${className}`} aria-hidden="true">
      {heights.map((height, index) => {
        const played = active && index / heights.length <= progress;
        return (
          <span
            key={index}
            className="min-w-[2px] flex-1 rounded-full transition-colors duration-150"
            style={{
              height: `${height * 100}%`,
              backgroundColor: played ? color : idleColor,
            }}
          />
        );
      })}
    </div>
  );
}
