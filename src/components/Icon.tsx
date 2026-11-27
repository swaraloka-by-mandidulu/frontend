import type { ReactNode } from "react";

export type IconName =
  | "search"
  | "play"
  | "pause"
  | "stop"
  | "volume"
  | "mute"
  | "sparkle"
  | "sliders"
  | "close"
  | "arrow-right"
  | "headphones"
  | "chevron-down"
  | "wave"
  | "upload"
  | "check"
  | "reset"
  | "skip-back"
  | "skip-forward"
  | "sun"
  | "moon"
  | "download";

const paths: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <path d="M9 5v14" />
      <path d="M15 5v14" />
    </>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" stroke="none" />,
  volume: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9H4Z" />
      <path d="m17 9 4 6m0-6-4 6" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.8L12 18l-1.7-5.5L4.8 10.7 10.3 9 12 3.5Z" />
      <path d="M19 16.5 19.8 19l2.2.8-2.2.7L19 22.5l-.8-2-2.2-.7 2.2-.8.8-2.5Z" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h10m4 0h2M4 17h4m4 0h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M4 12h15" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 14h3v6H5a1 1 0 0 1-1-1v-5Z" />
      <path d="M20 14h-3v6h2a1 1 0 0 0 1-1v-5Z" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  wave: (
    <>
      <path d="M3 12h2m2-4v8m3-12v16m3-12v8m3-10v12m3-8v4m3-2h2" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </>
  ),
  check: <path d="m5 12 4 4 10-10" />,
  reset: (
    <>
      <path d="M4 11a8 8 0 1 1 2 6" />
      <path d="M4 5v6h6" />
    </>
  ),
  "skip-back": (
    <>
      <path d="M19 5v14l-10-7 10-7Z" fill="currentColor" stroke="none" />
      <path d="M5 5v14" />
    </>
  ),
  "skip-forward": (
    <>
      <path d="M5 5v14l10-7L5 5Z" fill="currentColor" stroke="none" />
      <path d="M19 5v14" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  download: (
    <>
      <path d="M12 4v11" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 19h16" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
