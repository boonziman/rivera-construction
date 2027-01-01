import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ProjectVideo } from "@/components/project-video";
import { Photo, Shell, TradeChips } from "@/components/shell";
import { fallbackPortfolio } from "@/lib/portfolio-fallback";
import { useLivePortfolio } from "@/lib/use-live-portfolio";
import { projectsIn } from "@/lib/portfolio-types";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const category = fallbackPortfolio.categories.find((item) => item.slug === params.slug);
    if (!category) throw notFound();
    return { ...fallbackPortfolio, category };
  },
  notFoundComponent: MissingTrade,
  component: TradePage,
});

function TradePage() {
  const initial = Route.useLoaderData();
  const data = useLivePortfolio(initial);
  const category = data.categories.find((item) => item.slug === initial.category.slug) ?? initial.category;
  const { settings, categories, projects } = data;
  const photos = projectsIn(projects, category.slug);
  const index = categories.findIndex((item) => item.slug === category.slug);
  const prev = index > 0 ? categories[index - 1] : undefined;
  const next = index >= 0 && index < categories.length - 1 ? categories[index + 1] : undefined;

  return (
    <Shell settings={settings} title={`${category.name} · ${settings.companyName}`}>
      <TradeChips categories={categories} current={category.slug} />
      <header className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <p className="text-sm text-muted">{category.groupName}</p>
        <div className="mt-3 grid items-end gap-6 lg:grid-cols-12">
          <h1 className="font-serif text-5xl leading-none sm:text-6xl lg:col-span-7 lg:text-7xl">
            {category.name}
          </h1>
          <p className="max-w-md text-lg text-muted lg:col-span-5">{category.blurb}</p>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-5 pb-16 sm:px-8 lg:gap-24 lg:pb-24">
        {photos.length === 0 ? (
          <p className="text-muted">Photos for this trade are on the way.</p>
        ) : (
          photos.map((project, i) => (
            <article key={project.id}>
              <Photo
                src={project.image}
                alt={project.title}
                priority={i === 0}
                className="aspect-[4/3] w-full object-cover sm:aspect-video"
              />
              <div className="mt-5 grid gap-3 lg:grid-cols-12 lg:gap-8">
                <h2 className="font-serif text-3xl leading-none lg:col-span-5 lg:text-4xl">{project.title}</h2>
                <div className="lg:col-span-6 lg:col-start-7">
                  {project.location ? <p className="text-sm text-muted">{project.location}</p> : null}
                  {project.caption ? <p className="mt-2 max-w-xl text-muted">{project.caption}</p> : null}
                </div>
              </div>
              {project.videoUrl ? (
                <div className="mt-6 bg-ink">
                  <ProjectVideo url={project.videoUrl} poster={project.image} title={project.title} />
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
      <nav className="grid border-t border-line sm:grid-cols-2">
        {prev ? (
          <Link
            to="/work/$slug"
            params={{ slug: prev.slug }}
            className="border-b border-line px-5 py-8 sm:border-b-0 sm:border-r sm:px-8"
          >
            <span className="text-sm text-muted">Previous</span>
            <span className="mt-2 block font-serif text-3xl leading-none">{prev.name}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next ? (
          <Link
            to="/work/$slug"
            params={{ slug: next.slug }}
            className="px-5 py-8 sm:px-8 sm:text-right"
          >
            <span className="text-sm text-muted">Next</span>
            <span className="mt-2 block font-serif text-3xl leading-none">{next.name}</span>
          </Link>
        ) : null}
      </nav>
    </Shell>
  );
}

function MissingTrade() {
  return (
    <main className="grid min-h-svh place-items-center bg-paper px-6 text-center">
      <div>
        <h1 className="font-serif text-4xl">That trade is not on this portfolio.</h1>
        <Link to="/" className="mt-6 inline-flex h-12 items-center border border-ink px-5 font-medium">
          Back to the work
        </Link>
      </div>
    </main>
  );
}
