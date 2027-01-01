import { parseVideo } from "@/lib/video";

export function ProjectVideo({
  url,
  poster,
  title,
}: {
  url: string;
  poster?: string;
  title: string;
}) {
  const parsed = parseVideo(url);
  if (!parsed) return null;
  if (parsed.type === "file") {
    return (
      <video
        className="aspect-video w-full bg-ink"
        controls
        playsInline
        preload="none"
        poster={poster}
      >
        <source src={parsed.src} type={parsed.src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
      </video>
    );
  }
  const src =
    parsed.type === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${parsed.id}`
      : `https://player.vimeo.com/video/${parsed.id}`;
  return (
    <iframe
      className="aspect-video w-full bg-ink"
      src={src}
      title={title}
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  );
}
