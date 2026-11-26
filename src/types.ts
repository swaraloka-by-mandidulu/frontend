export const INSTRUMENT_IDS = [
  "angklung",
  "gamelan",
  "bonang",
  "saron",
  "gong-ageng",
  "kendang",
  "suling",
  "kacapi",
  "tifa",
  "sasando",
  "gamba",
] as const;

export type InstrumentId = (typeof INSTRUMENT_IDS)[number];

export type PreviewUrls = {
  "preview-hq-mp3": string;
  "preview-lq-mp3": string;
  "preview-hq-ogg": string;
  "preview-lq-ogg": string;
};

export type SoundSample = {
  id: number;
  name: string;
  tags: string[];
  username: string;
  license: string;
  url: string;
  duration: number;
  score?: number;
  previews: PreviewUrls;
};

export type SearchResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: SoundSample[];
};

export type SampleSearchResult = {
  data: SearchResponse;
  broadened: boolean;
};

export type ErrorResponse = {
  detail?: string;
};

export type ApiErrorKind =
  | "unsupported"
  | "validation"
  | "auth"
  | "rate-limited"
  | "server"
  | "unreachable"
  | "unknown";
