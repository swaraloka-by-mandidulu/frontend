import type {
  ApiErrorKind,
  InstrumentId,
  SampleSearchResult,
  SearchResponse,
} from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class SamplesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly kind: ApiErrorKind,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = "SamplesApiError";
  }
}

function describeHttpError(status: number): {
  message: string;
  kind: ApiErrorKind;
  retryable: boolean;
} {
  switch (status) {
    case 400:
      return {
        message: "Instrument tidak didukung.",
        kind: "unsupported",
        retryable: false,
      };
    case 422:
      return {
        message: "Permintaan tidak valid. Periksa kembali parameter pencarian.",
        kind: "validation",
        retryable: false,
      };
    case 401:
    case 403:
      return {
        message: "Autentikasi server sample bermasalah. Hubungi administrator.",
        kind: "auth",
        retryable: false,
      };
    case 429:
      return {
        message: "Terlalu banyak permintaan. Coba lagi sebentar.",
        kind: "rate-limited",
        retryable: true,
      };
    case 502:
      return {
        message: "Server sample sedang tidak dapat dihubungi.",
        kind: "server",
        retryable: true,
      };
    case 500:
      return {
        message: "Terjadi gangguan pada server sample.",
        kind: "server",
        retryable: true,
      };
    default:
      return {
        message: "Gagal memuat sample.",
        kind: "unknown",
        retryable: true,
      };
  }
}

/**
 * Fetch one page of sounds for a canonical instrument ID.
 * Per API_CONTRACT.md this is the ONLY search call the frontend makes:
 * no Freesound query, tag, descriptor, filter, or API key is sent here.
 */
export async function getInstrumentSamples(
  instrument: InstrumentId,
  page = 1,
  pageSize = 12,
  signal?: AbortSignal,
): Promise<SampleSearchResult> {
  const params = new URLSearchParams({
    instrument,
    page: String(page),
    page_size: String(pageSize),
  });

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/sounds/search?${params.toString()}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    throw new SamplesApiError(
      "Tidak dapat terhubung ke server sample.",
      0,
      "unreachable",
      true,
    );
  }

  if (!response.ok) {
    // Error bodies are intentionally not rendered: they may contain backend internals.
    await response.json().catch(() => null);
    const mapped = describeHttpError(response.status);
    throw new SamplesApiError(mapped.message, response.status, mapped.kind, mapped.retryable);
  }

  const data = (await response.json()) as SearchResponse;
  if (!data || !Array.isArray(data.results) || typeof data.count !== "number") {
    throw new SamplesApiError("Respons server sample tidak valid.", response.status, "server", true);
  }

  return {
    data,
    broadened: response.headers.get("X-Freesound-Broadened") === "true",
  };
}
