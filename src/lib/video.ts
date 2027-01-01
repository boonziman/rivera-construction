export type ParsedVideo =
  | { type: "file"; src: string }
  | { type: "youtube"; id: string }
  | { type: "vimeo"; id: string };

export function parseVideo(url: string | null | undefined): ParsedVideo | null {
  const raw = (url ?? "").trim();
  if (!raw) return null;
  if (raw.startsWith("/work/") && !raw.includes("..") && /\.(mp4|webm)$/i.test(raw)) {
    return { type: "file", src: raw };
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    return /^[\w-]{6,}$/.test(id) ? { type: "youtube", id } : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id = parsed.searchParams.get("v") ?? "";
    return /^[\w-]{6,}$/.test(id) ? { type: "youtube", id } : null;
  }
  if (host === "vimeo.com") {
    const id = parsed.pathname.split("/").filter(Boolean).pop() ?? "";
    return /^\d+$/.test(id) ? { type: "vimeo", id } : null;
  }
  if (/\.(mp4|webm)$/i.test(parsed.pathname)) return { type: "file", src: raw };
  return null;
}

export function assertVideoUrl(url: string) {
  const raw = url.trim();
  if (!raw) return;
  if (parseVideo(raw)) return;
  throw new Error("Use a YouTube, Vimeo, or direct https .mp4 link.");
}
