import type { InstrumentId } from "../types";

export interface InstrumentOption {
  id: InstrumentId;
  label: string;
  initials: string;
  accent: string;
}

/** IDs MUST stay identical to API_CONTRACT.md. Labels may be translated. */
export const instruments: InstrumentOption[] = [
  { id: "angklung", label: "Angklung", initials: "AK", accent: "#8bc46c" },
  { id: "gamelan", label: "Gamelan", initials: "GM", accent: "#f0a93c" },
  { id: "bonang", label: "Bonang", initials: "BN", accent: "#e8b84b" },
  { id: "saron", label: "Saron", initials: "SR", accent: "#d9a441" },
  { id: "gong-ageng", label: "Gong Ageng", initials: "GA", accent: "#c98235" },
  { id: "kendang", label: "Kendang", initials: "KD", accent: "#d98b63" },
  { id: "suling", label: "Suling", initials: "SL", accent: "#6fc0b0" },
  { id: "kacapi", label: "Kacapi", initials: "KC", accent: "#c9a06b" },
  { id: "tifa", label: "Tifa", initials: "TF", accent: "#e0835b" },
  { id: "sasando", label: "Sasando", initials: "SS", accent: "#7ec6a8" },
  { id: "gamba", label: "Gamba", initials: "GB", accent: "#d79b6a" },
];

export function instrumentLabel(id: InstrumentId) {
  return instruments.find((instrument) => instrument.id === id)?.label ?? id;
}
