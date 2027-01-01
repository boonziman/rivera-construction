import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { smsHref, telHref, type Settings } from "@/lib/portfolio-types";

export function Shell({
  settings,
  title,
  showBar = true,
  children,
}: {
  settings: Settings;
  title?: string;
  showBar?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = title || settings.companyName;
  }, [settings.companyName, title]);

  return (
    <div className={showBar ? "page-pad" : ""}>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="site-header fixed inset-x-0 top-0 z-30 flex h-16 flex-col border-b border-line bg-paper">
        <div className="h-0.5 shrink-0 bg-copper" />
        <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 items-center justify-between gap-6 px-5 sm:px-8">
          <Link to="/" className="min-w-0 truncate font-serif text-2xl leading-none tracking-tight">
            {settings.companyName}
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Page">
            <Link to="/" hash="work" className="inline-flex h-11 items-center px-3 text-sm">
              Work
            </Link>
            <Link to="/" hash="quotes" className="inline-flex h-11 items-center px-3 text-sm">
              Quotes
            </Link>
            <Link to="/" hash="contact" className="inline-flex h-11 items-center px-3 text-sm">
              Contact
            </Link>
          </nav>
          <div className="flex shrink-0 items-center gap-4">
            <a href={telHref(settings.phone)} className="hidden text-sm lg:inline">
              {settings.phone}
            </a>
            <a
              href={telHref(settings.phone)}
              className="hidden h-11 items-center bg-ink px-5 text-sm font-medium text-on-ink md:inline-flex"
            >
              Call
            </a>
          </div>
        </div>
      </header>
      <main id="content" className="pt-16">
        {children}
      </main>
      <footer className="site-footer border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
          <div>
            <p className="font-serif text-4xl leading-none">{settings.companyName}</p>
            <p className="mt-4 max-w-xs text-sm text-muted">{settings.tagline}</p>
          </div>
          <div className="text-sm">
            <p className="text-muted">License</p>
            <p className="mt-1">{settings.licenseNumber}</p>
            <p className="mt-1 text-muted">{settings.licenseNote}</p>
            <p className="mt-5 text-muted">Where</p>
            <p className="mt-1">{settings.serviceArea}</p>
          </div>
          <div className="flex flex-col text-sm md:items-end">
            <a href={telHref(settings.phone)} className="inline-flex h-11 items-center">
              {settings.phone}
            </a>
            {settings.email ? (
              <a href={`mailto:${settings.email}`} className="text-muted">
                {settings.email}
              </a>
            ) : null}
            <Link to="/admin" className="mt-6 inline-flex h-11 items-center text-muted">
              Studio
            </Link>
          </div>
        </div>
      </footer>
      {showBar ? (
        <nav
          className="mobile-bar fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-2 border-t border-line bg-paper safe-bottom md:hidden"
          aria-label="Quick contact"
        >
          <a href={telHref(settings.phone)} className="flex items-center justify-center text-sm font-medium">
            Call
          </a>
          <a
            href={smsHref(settings.phone)}
            className="flex items-center justify-center border-l border-line text-sm font-medium"
          >
            Text
          </a>
        </nav>
      ) : null}
    </div>
  );
}

export function TradeChips({
  categories,
  current,
}: {
  categories: { slug: string; name: string }[];
  current?: string;
}) {
  return (
    <div className="sticky top-16 z-20 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="no-scrollbar mx-auto flex max-w-7xl gap-5 overflow-x-auto px-5 py-3 sm:px-8 lg:flex-wrap lg:gap-x-6 lg:gap-y-1">
        {categories.map((category) => {
          const active = category.slug === current;
          return (
            <Chip key={category.slug} slug={category.slug} name={category.name} active={active} />
          );
        })}
      </div>
    </div>
  );
}

export function Photo({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      className={className}
    />
  );
}

function Chip({ slug, name, active }: { slug: string; name: string; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const parent = el.parentElement;
    if (!parent) return;
    const edge = el.getBoundingClientRect();
    const box = parent.getBoundingClientRect();
    if (edge.left < box.left || edge.right > box.right) {
      el.scrollIntoView({ inline: "center", block: "nearest" });
    }
  }, [active]);

  return (
    <span ref={ref} className="shrink-0">
      <Link
        to="/work/$slug"
        params={{ slug }}
        className={
          "inline-flex h-11 items-center border-b-2 text-sm " +
          (active ? "border-ink font-medium" : "border-transparent text-muted")
        }
      >
        {name}
      </Link>
    </span>
  );
}
