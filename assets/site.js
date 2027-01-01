function src(path) {
  if (!path) return "";
  if (/^https?:|^media\//.test(path)) return path;
  return "media/" + path.split("/").pop();
}
function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "\u0026amp;")
    .replaceAll("<", "\u0026lt;")
    .replaceAll(">", "\u0026gt;")
    .replaceAll('"', "\u0026quot;");
}
function tel(phone) {
  return "tel:" + String(phone).replace(/[^\d+]/g, "");
}
function sms(phone) {
  return "sms:" + String(phone).replace(/[^\d+]/g, "");
}

function paint(data) {
  const path = location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  const slug = (path.match(/\/work\/([^/]+)$/) || [])[1];
  const main = document.querySelector("main");
  if (!main || location.pathname.includes("/studio")) return;
  main.innerHTML = slug ? trade(data, slug) : home(data);
  const category = data.categories.find((item) => item.slug === slug);
  document.title = slug
    ? (category ? category.name + " · " : "") + data.settings.companyName
    : data.settings.companyName;
}

function home(data) {
  const { settings, categories, projects, testimonials } = data;
  const groups = ["Living", "Site", "Structure"].map((name) => ({
    name,
    categories: categories.filter((item) => item.groupName === name),
  }));
  const cover = (category) =>
    projects.find((item) => item.categorySlug === category)?.image || settings.heroImage;
  const work = groups
    .map(
      (group) => `<div class="group">
        <div class="group-head"><h3>${esc(group.name)}</h3><span>${group.categories.length}</span></div>
        <div class="card-grid ${group.categories.length === 3 ? "cols-3" : "cols-4"}">
          ${group.categories
            .map(
              (category) => `<a class="card" href="work/${category.slug}/">
                <img src="${src(cover(category.slug))}" alt="" />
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
  const retrofit = projects.find((item) => item.categorySlug === "retrofit");
  const plans = projects.find((item) => item.categorySlug === "plans");
  return `
    <section class="hero">
      <div class="hero-photo"><img src="${src(settings.heroImage)}" alt="" /></div>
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
    <section class="about"><p class="muted">About</p><p>${esc(settings.about)}</p></section>
    <section id="work" class="work">
      <div class="work-head">
        <h2>The work</h2>
        <p class="muted">Open a trade. Each one has the photos, and a video when the job has one.</p>
      </div>
      ${work}
    </section>
    ${settings.heroVideo ? `<section class="film"><div><h2>Watch a house</h2><p class="muted">A short walk through a finished home.</p></div><video controls playsinline poster="${src(settings.heroImage)}" src="${src(settings.heroVideo)}"></video></section>` : ""}
    ${retrofit ? `<section class="split"><img src="${src(retrofit.image)}" alt="${esc(retrofit.title)}" /><div class="split-copy"><p class="muted">Structure</p><h2>Bolting, retrofit, foundation</h2><p class="muted">Older Los Angeles houses need the sill tied to the foundation before a nicer kitchen matters.</p><a class="btn line" href="work/retrofit/">See the structural work</a></div></section>` : ""}
    ${plans ? `<section class="split flip"><div class="split-copy"><p class="muted">Drawings</p><h2>Plans & blueprints</h2><p class="muted">The sketch, the permit set, and the sheets the crew actually builds from.</p><a class="btn line" href="work/plans/">Open the plans</a></div><img src="${src(plans.image)}" alt="" /></section>` : ""}
    <section id="quotes" class="quotes"><h2>From homeowners</h2><div class="quote-grid">${quotes}</div></section>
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
    </section>`;
}

function trade(data, slug) {
  const category = data.categories.find((item) => item.slug === slug);
  if (!category) {
    return `<section class="trade-head"><h1>That trade is not on this portfolio.</h1><p><a class="btn line" href="./">Back to the work</a></p></section>`;
  }
  const photos = data.projects.filter((item) => item.categorySlug === slug);
  const index = data.categories.findIndex((item) => item.slug === slug);
  const prev = data.categories[index - 1];
  const next = data.categories[index + 1];
  const chips = data.categories
    .map((item) => `<a class="${item.slug === slug ? "on" : ""}" href="work/${item.slug}/">${esc(item.name)}</a>`)
    .join("");
  const articles = photos
    .map((project) => {
      const video =
        project.videoUrl && /\.mp4($|\?)/.test(project.videoUrl)
          ? `<video controls playsinline poster="${src(project.image)}" src="${src(project.videoUrl)}"></video>`
          : project.videoUrl
            ? `<p><a href="${esc(project.videoUrl)}">Watch the video</a></p>`
            : "";
      return `<article>
        <img src="${src(project.image)}" alt="${esc(project.title)}" />
        <div class="caption"><h2>${esc(project.title)}</h2><div>
          ${project.location ? `<p class="muted">${esc(project.location)}</p>` : ""}
          <p class="muted">${esc(project.caption)}</p>
        </div></div>${video}</article>`;
    })
    .join("");
  return `<nav class="chips" aria-label="Trades">${chips}</nav>
    <header class="trade-head"><p class="muted">${esc(category.groupName)}</p>
      <div><h1>${esc(category.name)}</h1><p class="lede">${esc(category.blurb)}</p></div></header>
    <div class="trade-body">${articles || `<p class="muted">Photos for this trade are on the way.</p>`}</div>
    <nav class="pager">
      ${prev ? `<a href="work/${prev.slug}/"><span>Previous</span>${esc(prev.name)}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="work/${next.slug}/"><span>Next</span>${esc(next.name)}</a>` : ""}
    </nav>`;
}

fetch("data/portfolio.json", { cache: "no-store" })
  .then((response) => response.json())
  .then(paint)
  .catch(() => {});
