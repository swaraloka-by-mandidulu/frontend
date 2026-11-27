import type { SoundSample } from "../types";

function safeFilename(name: string, id: number) {
  const cleaned = name
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${cleaned || "sample"}-${id}.mp3`;
}

function triggerDownload(href: string, filename: string, objectUrl = false) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  if (!objectUrl) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Downloads the audible preview, never the protected original `download` URL.
 * Blob download is attempted first; direct preview link is the fallback when
 * the preview host blocks cross-origin fetch.
 */
export async function downloadSamplePreview(sample: SoundSample) {
  const preview =
    sample.previews?.["preview-hq-mp3"] ?? sample.previews?.["preview-lq-mp3"];
  if (!preview) throw new Error("Sample ini tidak memiliki cuplikan audio.");

  const filename = safeFilename(sample.name, sample.id);

  try {
    const response = await fetch(preview, { mode: "cors" });
    if (!response.ok) throw new Error("Gagal mengambil cuplikan audio.");
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    triggerDownload(objectUrl, filename, true);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
  } catch {
    triggerDownload(preview, filename);
  }
}
