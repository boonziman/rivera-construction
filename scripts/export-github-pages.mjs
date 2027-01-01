import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] || "/tmp/rivera-pages";
const data = JSON.parse(readFileSync(join(root, "scripts/pages-data.json"), "utf8"));

const esc = (value) =>
  String(value)
    .replaceAll("&", "\u0026amp;")
    .replaceAll("<", "\u0026lt;")
    .replaceAll(">", "\u0026gt;")
    .replaceAll('"', "\u0026quot;");

const media = (path) => `media/${path.split("/").pop()}`;
const tel = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;
const sms = (phone) => `sms:${phone.replace(/[^\d+]/g, "")}`;

function shell({ title, body, script = "assets/site.js" }) {
  const { settings } = data;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <base href="/rivera-construction/" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Outfit:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/site.css?v=4" />
  ${script ? `<script src="${script}?v=4" defer></script>` : ""}
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="copper-line"></div>
    <div class="header-row">
      <a class="brand" href="./">${esc(settings.companyName)}</a>
      <nav class="desk-nav" aria-label="Page">
        <a href="./#work">Work</a>
        <a href="./#quotes">Quotes</a>
        <a href="./#contact">Contact</a>
      </nav>
      <div class="header-actions">
        <a class="phone-text" href="${tel(settings.phone)}">${esc(settings.phone)}</a>
        <a class="call-btn" href="${tel(settings.phone)}">Call</a>
      </div>
    </div>
  </header>
  <main id="content">${body}</main>
  <footer class="site-footer">
    <div class="footer-grid">
      <div>
        <p class="footer-name">${esc(settings.companyName)}</p>
        <p class="muted narrow">${esc(settings.tagline)}</p>
      </div>
      <div>
        <p class="muted">License</p>
        <p>${esc(settings.licenseNumber)}</p>
        <p class="muted">${esc(settings.licenseNote)}</p>
        <p class="muted gap">Where</p>
        <p>${esc(settings.serviceArea)}</p>
      </div>
      <div class="footer-contact">
        <a href="${tel(settings.phone)}">${esc(settings.phone)}</a>
        <a class="muted" href="mailto:${esc(settings.email)}">${esc(settings.email)}</a>
        <a class="studio-link" href="studio/">Studio</a>
      </div>
    </div>
  </footer>
  <nav class="mobile-bar" aria-label="Quick contact">
    <a href="${tel(settings.phone)}">Call</a>
    <a href="${sms(settings.phone)}">Text</a>
  </nav>
</body>
</html>`;
}

function home() {
  const { settings, categories, projects, testimonials } = data;
  const groups = ["Living", "Site", "Structure"].map((name) => ({
    name,
    categories: categories.filter((item) => item.groupName === name),
  }));
  const retrofit = projects.find((item) => item.categorySlug === "retrofit");
  const plans = projects.find((item) => item.categorySlug === "plans");
  const cover = (slug) => projects.find((item) => item.categorySlug === slug)?.image || settings.heroImage;

  const work = groups
    .map(
      (group) => `<div class="group">
        <div class="group-head"><h3>${esc(group.name)}</h3><span>${group.categories.length}</span></div>
        <div class="card-grid ${group.categories.length === 3 ? "cols-3" : "cols-4"}">
          ${group.categories
            .map(
              (category) => `<a class="card" href="work/${category.slug}/">
                <img src="${media(cover(category.slug))}" alt="" />
                <span>${esc(category.name)}</span>
              </a>`,
            )
            .join("")}
        </div>
      </div>`,
    )
    .join("");

  const quotes = testimonials
    .map(
      (item) => `<figure>
        <blockquote>${esc(item.quote)}</blockquote>
        <figcaption>${esc(item.clientName)}<span>${esc(item.detail)}</span></figcaption>
      </figure>`,
    )
    .join("");

  return shell({
    title: settings.companyName,
    body: `
      <section class="hero">
        <div class="hero-photo"><img src="${media(settings.heroImage)}" alt="" /></div>
        <div class="hero-copy">
          <p class="muted">${esc(settings.licenseNote)}</p>
          <h1>${esc(settings.companyName)}</h1>
          <p class="lede">${esc(settings.tagline)}</p>
          <div class="actions">
            <a class="btn copper" href="${tel(settings.phone)}">Call ${esc(settings.phone)}</a>
            <a class="btn line" href="#work">See the work</a>
          </div>
        </div>
      </section>
      <section class="creds">
        <div><p class="muted">License</p><p class="cred">${esc(settings.licenseNumber)}</p></div>
        <div><p class="muted">Service area</p><p class="cred">${esc(settings.serviceArea)}</p></div>
        <div><p class="muted">Hours</p><p class="cred">${esc(settings.hours)}</p></div>
      </section>
      <section class="about">
        <p class="muted">About</p>
        <p>${esc(settings.about)}</p>
      </section>
      <section id="work" class="work">
        <div class="work-head">
          <h2>The work</h2>
          <p class="muted">Open a trade. Each one has the photos, and a video when the job has one.</p>
        </div>
        ${work}
      </section>
      <section class="film">
        <div>
          <h2>Watch a house</h2>
          <p class="muted">A short walk through a finished home.</p>
        </div>
        <video controls playsinline poster="${media(settings.heroImage)}" src="${media(settings.heroVideo)}"></video>
      </section>
      <section class="split">
        <img src="${media(retrofit.image)}" alt="${esc(retrofit.title)}" />
        <div class="split-copy">
          <p class="muted">Structure</p>
          <h2>Bolting, retrofit, foundation</h2>
          <p class="muted">Older Los Angeles houses need the sill tied to the foundation before a nicer kitchen matters. Plates, anchors, and the concrete under the walls.</p>
          <a class="btn line" href="work/retrofit/">See the structural work</a>
        </div>
      </section>
      <section class="split flip">
        <div class="split-copy">
          <p class="muted">Drawings</p>
          <h2>Plans & blueprints</h2>
          <p class="muted">The sketch, the permit set, and the sheets the crew actually builds from.</p>
          <a class="btn line" href="work/plans/">Open the plans</a>
        </div>
        <img src="${media(plans.image)}" alt="" />
      </section>
      <section id="quotes" class="quotes">
        <h2>From homeowners</h2>
        <div class="quote-grid">${quotes}</div>
      </section>
      <section id="contact" class="contact">
        <div>
          <h2>Tell him what the house needs.</h2>
          <p class="muted">${esc(settings.hours)}</p>
          <div class="actions">
            <a class="btn copper" href="${tel(settings.phone)}">Call ${esc(settings.phone)}</a>
            <a class="btn line" href="${sms(settings.phone)}">Text</a>
          </div>
        </div>
        <dl>
          <div><dt class="muted">License</dt><dd class="cred">${esc(settings.licenseNumber)}</dd><dd class="muted">${esc(settings.licenseNote)}</dd></div>
          <div><dt class="muted">Area</dt><dd>${esc(settings.serviceArea)}</dd><dd class="muted">${esc(settings.addressLine)}</dd></div>
          <div><dt class="muted">Email</dt><dd><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></dd></div>
        </dl>
      </section>`,
  });
}

function trade(category, index) {
  const { settings, categories, projects } = data;
  const photos = projects.filter((item) => item.categorySlug === category.slug);
  const prev = categories[index - 1];
  const next = categories[index + 1];
  const chips = categories
    .map(
      (item) =>
        `<a class="${item.slug === category.slug ? "on" : ""}" href="work/${item.slug}/">${esc(item.name)}</a>`,
    )
    .join("");
  const articles = photos
    .map((project) => {
      const video = project.videoUrl
        ? `<video controls playsinline poster="${media(project.image)}" src="${media(project.videoUrl)}"></video>`
        : "";
      return `<article>
        <img src="${media(project.image)}" alt="${esc(project.title)}" />
        <div class="caption">
          <h2>${esc(project.title)}</h2>
          <div>
            ${project.location ? `<p class="muted">${esc(project.location)}</p>` : ""}
            <p class="muted">${esc(project.caption)}</p>
          </div>
        </div>
        ${video}
      </article>`;
    })
    .join("");

  return shell({
    title: `${category.name} · ${settings.companyName}`,
    body: `
      <nav class="chips" aria-label="Trades">${chips}</nav>
      <header class="trade-head">
        <p class="muted">${esc(category.groupName)}</p>
        <div>
          <h1>${esc(category.name)}</h1>
          <p class="lede">${esc(category.blurb)}</p>
        </div>
      </header>
      <div class="trade-body">${articles}</div>
      <nav class="pager">
        ${prev ? `<a href="work/${prev.slug}/"><span>Previous</span>${esc(prev.name)}</a>` : "<span></span>"}
        ${next ? `<a class="next" href="work/${next.slug}/"><span>Next</span>${esc(next.name)}</a>` : ""}
      </nav>`,
  });
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
mkdirSync(join(out, "media"), { recursive: true });
cpSync(join(root, "public/work"), join(out, "media"), { recursive: true });
cpSync(join(root, "scripts/pages-site.css"), join(out, "assets/site.css"));
writeFileSync(join(out, ".nojekyll"), "");
writeFileSync(join(out, "index.html"), home());
writeFileSync(join(out, "404.html"), home());
for (const [index, category] of data.categories.entries()) {
  const dir = join(out, "work", category.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), trade(category, index));
}
mkdirSync(join(out, "data"), { recursive: true });
mkdirSync(join(out, "studio"), { recursive: true });
writeFileSync(join(out, "data/portfolio.json"), JSON.stringify(data, null, 2));
cpSync(join(root, "scripts/pages-site.js"), join(out, "assets/site.js"));
cpSync(join(root, "scripts/pages-studio.js"), join(out, "assets/studio.js"));
writeFileSync(
  join(out, "studio/index.html"),
  shell({
    title: `Studio · ${data.settings.companyName}`,
    script: "assets/studio.js",
    body: `<section class="studio"><h1>Studio</h1><p class="muted">Loading…</p></section>`,
  }),
);
console.log(`wrote ${out}`);
