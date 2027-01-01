import { createFileRoute, Link } from "@tanstack/react-router";
import { ProjectVideo } from "@/components/project-video";
import { Photo, Shell } from "@/components/shell";
import { fallbackPortfolio } from "@/lib/portfolio-fallback";
import { useLivePortfolio } from "@/lib/use-live-portfolio";
import { coverFor, groupCategories, smsHref, telHref } from "@/lib/portfolio-types";

export const Route = createFileRoute("/")({
  loader: () => fallbackPortfolio,
  component: Home,
});

function Home() {
  const data = useLivePortfolio(Route.useLoaderData());
  const { settings, categories, projects, testimonials } = data;
  const groups = groupCategories(categories);
  const retrofit = projects.find((project) => project.categorySlug === "retrofit");
  const plans = projects.find((project) => project.categorySlug === "plans");

  return (
    <Shell settings={settings}>
      <section className="border-b border-line lg:hero-frame lg:flex">
        <div className="relative h-72 sm:h-96 lg:h-auto lg:w-7/12 lg:shrink-0">
          <Photo
            src={settings.heroImage}
            alt=""
            priority
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:w-5/12 lg:px-12 lg:py-16">
          <p className="text-sm text-muted">{settings.licenseNote}</p>
          <h1 className="mt-4 font-serif text-5xl leading-none sm:text-6xl xl:text-7xl">
            {settings.companyName}
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">{settings.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={telHref(settings.phone)}
              className="inline-flex h-12 items-center bg-copper px-6 font-medium text-on-copper"
            >
              Call {settings.phone}
            </a>
            <a
              href="#work"
              className="inline-flex h-12 items-center border border-ink px-6 font-medium"
            >
              See the work
            </a>
          </div>
        </div>
      </section>

      <section className="border-b border-line" aria-label="Credentials">
        <dl className="mx-auto grid max-w-7xl sm:grid-cols-3">
          <div className="border-b border-line px-5 py-6 sm:border-b-0 sm:border-r sm:px-8">
            <dt className="text-sm text-muted">License</dt>
            <dd className="mt-1 font-serif text-2xl">{settings.licenseNumber}</dd>
          </div>
          <div className="border-b border-line px-5 py-6 sm:border-b-0 sm:border-r sm:px-8">
            <dt className="text-sm text-muted">Service area</dt>
            <dd className="mt-1 font-serif text-2xl">{settings.serviceArea}</dd>
          </div>
          <div className="px-5 py-6 sm:px-8">
            <dt className="text-sm text-muted">Hours</dt>
            <dd className="mt-1 font-serif text-2xl">{settings.hours}</dd>
          </div>
        </dl>
      </section>

      <section className="bg-paper-2">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <p className="text-sm text-muted lg:col-span-3">About</p>
          <p className="font-serif text-2xl leading-snug lg:col-span-9 lg:text-4xl">{settings.about}</p>
        </div>
      </section>

      <section id="work" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="flex flex-col gap-4 border-b border-line pb-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-serif text-5xl leading-none lg:text-6xl">The work</h2>
            <p className="max-w-sm text-muted">
              Open a trade. Each one has the photos, and a video when the job has one.
            </p>
          </div>
          <div className="mt-14 space-y-16">
            {groups.map((group) => (
              <div key={group.name}>
                <div className="mb-6 flex items-baseline justify-between border-b border-line pb-3">
                  <h3 className="font-serif text-3xl">{group.name}</h3>
                  <span className="text-sm text-muted">{group.categories.length}</span>
                </div>
                <div
                  className={
                    "grid grid-cols-2 gap-x-3 gap-y-8 lg:gap-x-5 lg:gap-y-10 " +
                    (group.categories.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")
                  }
                >
                  {group.categories.map((category) => (
                    <Link
                      key={category.slug}
                      to="/work/$slug"
                      params={{ slug: category.slug }}
                      className="group block"
                    >
                      <div className="overflow-hidden bg-paper-2">
                        <Photo
                          src={coverFor(projects, category.slug, settings.heroImage)}
                          alt=""
                          className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <span className="mt-3 block font-serif text-xl leading-tight lg:text-2xl">
                        {category.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {settings.heroVideo ? (
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-7xl items-end gap-6 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-4xl leading-none lg:text-5xl">Watch a house</h2>
              <p className="mt-4 max-w-sm text-muted">A short walk through a finished home.</p>
            </div>
            <div className="bg-ink lg:col-span-8">
              <ProjectVideo url={settings.heroVideo} poster={settings.heroImage} title="Project walkthrough" />
            </div>
          </div>
        </section>
      ) : null}

      {retrofit ? (
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
            <div className="relative lg:min-h-96">
              <Photo
                src={retrofit.image}
                alt={retrofit.title}
                className="aspect-[4/3] h-full w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto"
              />
            </div>
            <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:px-14 lg:py-20">
              <p className="text-sm text-muted">Structure</p>
              <h2 className="mt-3 font-serif text-4xl leading-none lg:text-5xl">
                Bolting, retrofit, foundation
              </h2>
              <p className="mt-5 max-w-md text-muted">
                Older Los Angeles houses need the sill tied to the foundation before a nicer kitchen
                matters. Plates, anchors, and the concrete under the walls.
              </p>
              <Link
                to="/work/$slug"
                params={{ slug: "retrofit" }}
                className="mt-8 inline-flex h-12 items-center self-start border border-ink px-5 font-medium"
              >
                See the structural work
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {plans ? (
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
            <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:order-1 lg:px-14 lg:py-20">
              <p className="text-sm text-muted">Drawings</p>
              <h2 className="mt-3 font-serif text-4xl leading-none lg:text-5xl">Plans & blueprints</h2>
              <p className="mt-5 max-w-md text-muted">
                The sketch, the permit set, and the sheets the crew actually builds from.
              </p>
              <Link
                to="/work/$slug"
                params={{ slug: "plans" }}
                className="mt-8 inline-flex h-12 items-center self-start border border-ink px-5 font-medium"
              >
                Open the plans
              </Link>
            </div>
            <div className="relative lg:order-2 lg:min-h-96">
              <Photo
                src={plans.image}
                alt=""
                className="aspect-[4/3] h-full w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto"
              />
            </div>
          </div>
        </section>
      ) : null}

      {testimonials.length > 0 ? (
        <section id="quotes" className="scroll-mt-16 border-t border-line bg-paper-2">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
            <h2 className="font-serif text-5xl leading-none">From homeowners</h2>
            <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
              {testimonials.map((item) => (
                <figure key={item.id} className="border-t border-line pt-5">
                  <blockquote className="font-serif text-2xl italic leading-snug lg:text-3xl">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-5 text-sm">
                    {item.clientName}
                    <span className="mt-1 block text-muted">{item.detail}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="contact" className="scroll-mt-16 border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-5xl leading-none lg:text-7xl">Tell him what the house needs.</h2>
            <p className="mt-5 max-w-md text-muted">{settings.hours}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={telHref(settings.phone)}
                className="inline-flex h-12 items-center bg-copper px-6 font-medium text-on-copper"
              >
                Call {settings.phone}
              </a>
              <a
                href={smsHref(settings.phone)}
                className="inline-flex h-12 items-center border border-ink px-6 font-medium"
              >
                Text
              </a>
            </div>
          </div>
          <dl className="grid content-end gap-5 text-sm lg:col-span-5">
            <div className="border-t border-line pt-4">
              <dt className="text-muted">License</dt>
              <dd className="mt-1 font-serif text-3xl">{settings.licenseNumber}</dd>
              <dd className="mt-1 text-muted">{settings.licenseNote}</dd>
            </div>
            <div className="border-t border-line pt-4">
              <dt className="text-muted">Area</dt>
              <dd className="mt-1">{settings.serviceArea}</dd>
              <dd className="text-muted">{settings.addressLine}</dd>
            </div>
            {settings.email ? (
              <div className="border-t border-line pt-4">
                <dt className="text-muted">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>
    </Shell>
  );
}
