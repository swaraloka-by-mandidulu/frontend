export type Family = "Perkusi" | "Melodi" | "Strings" | "Wind" | "Ensemble";

export type SynthPreset =
  | "bonang"
  | "saron"
  | "gender"
  | "gong"
  | "angklung"
  | "suling"
  | "kendang"
  | "ukulele"
  | "cak"
  | "talempong"
  | "sasando"
  | "kecapi"
  | "rebana"
  | "tifa"
  | "ensemble";

export interface Sample {
  id: string;
  title: string;
  instrument: string;
  family: Family;
  genre: string;
  region: string;
  bpm: number;
  key: string;
  duration: number;
  tags: string[];
  description: string;
  plays: string;
  preset: SynthPreset;
  accent: string;
  featured?: boolean;
  isNew?: boolean;
}

export type SortOption = "populer" | "terbaru" | "bpm-asc" | "bpm-desc";
