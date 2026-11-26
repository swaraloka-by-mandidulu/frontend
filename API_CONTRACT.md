# Frontend–Backend Contract: Indonesian Instrument Sample Search

This document is the shared contract between:

- **Backend**: `be-Sounner`, a FastAPI app that owns the Freesound API key and calls `https://freesound.org/apiv2/search/`.
- **Frontend**: the website for preserving Indonesian musical instruments. The user picks an instrument; the frontend asks the backend for sound samples.

Both projects must agree on this contract. Do not change it without updating both sides.

> **Current implementation note:** `app/main.py` already implements the Freesound search call and the `query`, `tag`, `descriptor`, `filter`, `fields`, `sort`, `page`, and `page_size` parameters. It does **not** yet implement the `instrument` mapping, the default `tag:indonesia` filter, the broader-results header, or CORS. Those are required backend work for this contract to be true.

---

## 1. Responsibilities

### Backend must

- Expose a single public search endpoint.
- Accept a canonical `instrument` ID and derive the Freesound `query` from it.
- Always add `tag:indonesia` as the default country filter.
- Keep `FREESOUND_API_KEY` server-side. Never send it to the browser.
- Call Freesound with `Authorization: Token <key>`.
- Return Freesound’s sound-list JSON as-is.
- If the filtered search returns `count: 0`, retry once without the country filter and set `X-Freesound-Broadened: true` on the response.
- Enable CORS for the frontend origin.

### Frontend must

- Send only the canonical `instrument` ID plus pagination; do not build Freesound filters.
- Not call Freesound directly.
- Not send any API key.
- Read `X-Freesound-Broadened` and show a note when broader results are returned.
- Render audio from `previews`, not from `download`.
- Show attribution using `username`, `license`, and `url`.
- Use `page` for pagination. Do **not** call the `next`/`previous` URLs returned by Freesound.

---

## 2. Canonical instrument IDs

The frontend and backend must use exactly these IDs. Labels can be changed in the UI, but IDs must stay stable.

Backend derives `query` from the ID by replacing `-` with a space and wrapping multi-word queries in quotes.

| `instrument` id | Display label | Derived `query` |
| --- | --- | --- |
| `angklung` | Angklung | `angklung` |
| `gamelan` | Gamelan | `gamelan` |
| `bonang` | Bonang | `bonang` |
| `saron` | Saron | `saron` |
| `gong-ageng` | Gong Ageng | `"gong ageng"` |
| `kendang` | Kendang | `kendang` |
| `suling` | Suling | `suling` |
| `kacapi` | Kacapi | `kacapi` |
| `tifa` | Tifa | `tifa` |
| `sasando` | Sasando | `sasando` |
| `gamba` | Gamba | `gamba` |

Backend behavior:

- If `instrument` is missing or unknown, return `400` with a `detail` listing valid IDs.
- The default filter is exactly `tag:indonesia`. Use **`indonesia`**, not `indonesian`: live checks returned 17 vs 0 results for `angklung` and 182 vs 8 for `gamelan`.
- If Freesound returns `count: 0` with the default filter, retry once with the instrument query only. Return the second response with header `X-Freesound-Broadened: true`.
- Do not silently substitute a different instrument.

---

## 3. Endpoint

```http
GET /sounds/search
Content-Type: application/json
```

### Query parameters

| Name | Required | Type | Rules |
| --- | --- | --- | --- |
| `instrument` | yes | string | One of the IDs in the table above |
| `query` | no | string | Extra keywords appended to the derived query |
| `tag` | no | string, repeatable | Extra Freesound tag filters appended after `tag:indonesia` |
| `descriptor` | no | string, repeatable | Raw Freesound descriptor filter, e.g. `bpm:[60 TO 120]` |
| `filter` | no | string | Raw Freesound filter string for advanced use, appended after the default filter |
| `fields` | no | string | Defaults to `id,name,tags,username,license,url,previews,duration,score` |
| `sort` | no | string | Default `score` |
| `page` | no | integer | `>= 1`, default `1` |
| `page_size` | no | integer | `1..150`, frontend default `12` |

> Freesound’s filter field is singular: `tag`, not `tags`.

### Backend translation

For this request:

```http
GET /sounds/search?instrument=angklung&descriptor=pitch:[400 TO 900]&page=1&page_size=12
```

Backend builds:

```text
query=angklung
filter=tag:indonesia pitch:[400 TO 900]
fields=id,name,tags,username,license,url,previews,duration,score
sort=score
page=1
page_size=12
```

Then calls Freesound with the server-side token header.

Multiple `descriptor` values are joined with spaces, meaning AND:

```text
descriptor=bpm:[60 TO 120]&descriptor=note_name:E
→ filter=tag:indonesia bpm:[60 TO 120] note_name:E
```

Keep `TO` uppercase. Freesound requires it.

---

## 4. Response contract

Backend returns the Freesound sound-list JSON unchanged.

Possible success headers:

| Header | Meaning |
| --- | --- |
| `X-Freesound-Broadened: true` | First search with `tag:indonesia` returned zero; response is the broader retry |

TypeScript shape:

```ts
type PreviewUrls = {
  "preview-hq-mp3": string;
  "preview-lq-mp3": string;
  "preview-hq-ogg": string;
  "preview-lq-ogg": string;
};

type SoundSample = {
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

type SearchResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: SoundSample[];
};

type SampleSearchResult = {
  data: SearchResponse;
  broadened: boolean;
};

type ErrorResponse = {
  detail: string;
};
```

Example body:

```json
{
  "count": 17,
  "next": "https://freesound.org/apiv2/search/?...",
  "previous": null,
  "results": [
    {
      "id": 12345,
      "name": "angklung ensemble",
      "tags": ["angklung", "indonesia", "traditional"],
      "username": "recorder123",
      "license": "Attribution",
      "url": "https://freesound.org/people/recorder123/sounds/12345/",
      "duration": 3.4,
      "score": 5.1,
      "previews": {
        "preview-hq-mp3": "https://cdn.freesound.org/previews/...",
        "preview-lq-mp3": "https://cdn.freesound.org/previews/...",
        "preview-hq-ogg": "https://cdn.freesound.org/previews/...",
        "preview-lq-ogg": "https://cdn.freesound.org/previews/..."
      }
    }
  ]
}
```

> **Important:** `next` and `previous` are **Freesound URLs**, not backend URLs. Frontend must ignore them and instead call:

```text
GET /sounds/search?instrument=angklung&page=2&page_size=12
```

---

## 5. Error contract

All errors use FastAPI’s shape:

```json
{ "detail": "message" }
```

| Status | Meaning | Frontend behavior |
| --- | --- | --- |
| `200` | Success | Render `data.results`; check `broadened` |
| `400` | Unknown/missing `instrument` | Show “Instrument not supported” |
| `422` | Invalid param, e.g. `page=0` | Show validation message |
| `401` / `403` | Freesound rejected backend key | Show generic error; log server-side |
| `429` | Freesound rate limit | Show “Try again shortly” |
| `500` | Backend misconfigured, e.g. no API key | Show generic error |
| `502` | Freesound unreachable | Show retry button |

Frontend must not display raw backend internals or the API key.

---

## 6. CORS requirement

If frontend and backend run on different origins, backend must allow the frontend origin.

Development examples:

- Vite: `http://localhost:5173`
- Next.js: `http://localhost:3000`

Backend should use FastAPI `CORSMiddleware` with those origins plus the production domain. Without this, the browser blocks the request even if the API works in curl/Swagger.

Frontend base URL should come from an env var:

```ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
// or Next.js: process.env.NEXT_PUBLIC_API_BASE_URL
```

---

## 7. Audio + attribution rules

Frontend:

- Use `previews["preview-hq-mp3"]` for playback.
- Fall back to `preview-lq-mp3` if needed.
- Do not use `download`; it requires OAuth2 and is not implemented.
- Display for every sample:
  - sound name
  - uploader `username`
  - `license`
  - link to Freesound `url`
- If `broadened` is `true`, show a small note: “Broader results — not all samples are tagged Indonesia.”

Example UI line:

```text
“angklung ensemble” by recorder123 — Attribution — View on Freesound
```

This satisfies Freesound attribution expectations.

---

## 8. Frontend request example

```ts
export async function getInstrumentSamples(
  instrument: string,
  page = 1,
  pageSize = 12
): Promise<SampleSearchResult> {
  const params = new URLSearchParams({
    instrument,
    page: String(page),
    page_size: String(pageSize),
  });

  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/sounds/search?${params}`
  );

  if (!res.ok) {
    const err: ErrorResponse = await res.json();
    throw new Error(err.detail || "Failed to load samples");
  }

  return {
    data: (await res.json()) as SearchResponse,
    broadened: res.headers.get("X-Freesound-Broadened") === "true",
  };
}
```

Call it when the user selects an instrument:

```ts
const { data, broadened } = await getInstrumentSamples("angklung");
setSamples(data.results);
setTotal(data.count);
if (broadened) setNotice("Broader results — not all samples are tagged Indonesia.");
```

---

## 9. curl test

```bash
curl --get http://localhost:8000/sounds/search \
  --data-urlencode "instrument=angklung" \
  --data-urlencode "page=1" \
  --data-urlencode "page_size=12"
```

With a descriptor:

```bash
curl --get http://localhost:8000/sounds/search \
  --data-urlencode "instrument=gamelan" \
  --data-urlencode "descriptor=pitch:[200 TO 1200]" \
  --data-urlencode "page_size=12"
```

To see the broader-results header, use `curl -i` and test a sparsely tagged instrument:

```bash
curl -i --get http://localhost:8000/sounds/search \
  --data-urlencode "instrument=suling" \
  --data-urlencode "page_size=5"
```

---

## 10. Acceptance criteria

- Clicking an instrument triggers exactly one `GET /sounds/search?instrument=<id>`.
- Frontend sends no Freesound query or filter; backend derives both.
- Response is `200` and `data.results` is an array.
- Default search includes `tag:indonesia`.
- Zero-result searches retry once without the country tag and return `X-Freesound-Broadened: true`.
- Frontend shows the broader-results note when that header is present.
- Playable audio comes from `previews`.
- Attribution is visible for each sample.
- Pagination uses `page`, not Freesound’s `next` URL.
- Unknown instrument returns `400`, not an empty silent failure.
- Browser request succeeds from the frontend origin thanks to CORS.
- No Freesound key appears in frontend code, network requests, or logs.
