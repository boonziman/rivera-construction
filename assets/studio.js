const PASS_HASH = "8ba35ebe3d5c74320285c75c019a06197837d4b53ea93a3f6834d725be957117";
const REPO = "boonziman/rivera-construction";
const TOKEN_KEY = "rivera-github-token";
const SESSION_KEY = "rivera-studio-open";

const root = document.querySelector(".studio");
let data = null;

async function sha256(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function drawLock() {
  root.innerHTML = `<h1>Studio</h1>
    <p class="muted">Your dad uses this to change the phone number, the license, and the photos clients see.</p>
    <form id="lock">
      <label>Passcode<input name="key" type="password" autocomplete="current-password" required></label>
      <p class="error" id="err"></p>
      <button class="btn copper" type="submit">Open</button>
    </form>`;
  root.querySelector("#lock").addEventListener("submit", async (event) => {
    event.preventDefault();
    const key = new FormData(event.currentTarget).get("key");
    if ((await sha256(String(key))) !== PASS_HASH) {
      root.querySelector("#err").textContent = "That passcode is not right.";
      return;
    }
    sessionStorage.setItem(SESSION_KEY, "1");
    draw();
  });
}

function draw() {
  const token = localStorage.getItem(TOKEN_KEY) || "";
  const settings = data.settings;
  const categories = data.categories
    .map((item) => `<option value="${item.slug}">${item.name}</option>`)
    .join("");
  const projects = data.projects
    .map(
      (project, index) => `<div class="project" data-index="${index}">
        <strong>${project.title || "New photo"}</strong>
        <label>Title<input data-field="title" value="${escapeAttr(project.title)}"></label>
        <label>Neighborhood<input data-field="location" value="${escapeAttr(project.location)}"></label>
        <label>Caption<textarea data-field="caption">${escapeText(project.caption)}</textarea></label>
        <label>Trade<select data-field="categorySlug">${data.categories
          .map(
            (item) =>
              `<option value="${item.slug}" ${item.slug === project.categorySlug ? "selected" : ""}>${item.name}</option>`,
          )
          .join("")}</select></label>
        <label>Replace photo<input data-field="file" type="file" accept="image/*"></label>
        <label>Video link or leave blank<input data-field="videoUrl" value="${escapeAttr(project.videoUrl)}"></label>
        <button class="btn line" type="button" data-remove="${index}">Remove</button>
      </div>`,
    )
    .join("");
  const quotes = data.testimonials
    .map(
      (item, index) => `<div class="project" data-quote="${index}">
        <label>Quote<textarea data-q="quote">${escapeText(item.quote)}</textarea></label>
        <label>Name<input data-q="clientName" value="${escapeAttr(item.clientName)}"></label>
        <label>Job<input data-q="detail" value="${escapeAttr(item.detail)}"></label>
        <button class="btn line" type="button" data-remove-quote="${index}">Remove</button>
      </div>`,
    )
    .join("");

  root.innerHTML = `<h1>Studio</h1>
    <p class="muted">Saves go onto the live site. Clients see them after about a minute.</p>
    <form id="token">
      <label>GitHub token ${token ? "(saved on this phone)" : "(needed once)"}
        <input name="token" type="password" autocomplete="off" placeholder="${token ? "Saved. Paste a new one only to replace it." : "github_pat_..."}" value="">
      </label>
      <p class="muted">One time: GitHub → Settings → Developer settings → Personal access tokens → Fine-grained → Generate. Repository: rivera-construction only. Permission: Contents, Read and write. Paste it here. It stays on this phone, not on the website.</p>
      <button class="btn line" type="submit">Save token</button>
    </form>
    <form id="editor">
      <h2>Company</h2>
      <label>Name<input data-setting="companyName" value="${escapeAttr(settings.companyName)}"></label>
      <label>Phone<input data-setting="phone" value="${escapeAttr(settings.phone)}"></label>
      <label>Email<input data-setting="email" value="${escapeAttr(settings.email)}"></label>
      <label>License<input data-setting="licenseNumber" value="${escapeAttr(settings.licenseNumber)}"></label>
      <label>License line<input data-setting="licenseNote" value="${escapeAttr(settings.licenseNote)}"></label>
      <label>Tagline<input data-setting="tagline" value="${escapeAttr(settings.tagline)}"></label>
      <label>Service area<input data-setting="serviceArea" value="${escapeAttr(settings.serviceArea)}"></label>
      <label>Hours<input data-setting="hours" value="${escapeAttr(settings.hours)}"></label>
      <label>About<textarea data-setting="about">${escapeText(settings.about)}</textarea></label>
      <label>New cover photo<input id="hero" type="file" accept="image/*"></label>
      <h2>Photos</h2>
      ${projects}
      <div class="row">
        <button class="btn line" type="button" id="add">Add a photo</button>
      </div>
      <h2>What homeowners said</h2>
      ${quotes}
      <button class="btn line" type="button" id="add-quote">Add a quote</button>
      <p class="error" id="err"></p>
      <p class="ok" id="ok"></p>
      <button class="btn copper" type="submit">Save to the live site</button>
    </form>`;

  root.querySelector("#token").addEventListener("submit", (event) => {
    event.preventDefault();
    const next = new FormData(event.currentTarget).get("token").trim();
    if (next) localStorage.setItem(TOKEN_KEY, next);
    root.querySelector("#ok").textContent = localStorage.getItem(TOKEN_KEY)
      ? "Token saved on this phone."
      : "Paste the token first.";
  });
  root.querySelector("#add").addEventListener("click", () => {
    readForm();
    data.projects.push({
      categorySlug: data.categories[0].slug,
      title: "New photo",
      caption: "",
      location: "",
      image: data.settings.heroImage,
      videoUrl: "",
    });
    draw();
  });
  root.querySelector("#add-quote").addEventListener("click", () => {
    readForm();
    data.testimonials.push({ quote: "", clientName: "", detail: "" });
    draw();
  });
  root.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      readForm();
      data.projects.splice(Number(button.dataset.remove), 1);
      draw();
    });
  });
  root.querySelectorAll("[data-remove-quote]").forEach((button) => {
    button.addEventListener("click", () => {
      readForm();
      data.testimonials.splice(Number(button.dataset.removeQuote), 1);
      draw();
    });
  });
  root.querySelector("#editor").addEventListener("submit", (event) => {
    event.preventDefault();
    save().catch((error) => {
      root.querySelector("#err").textContent = error.message || "That did not save.";
    });
  });
}

function escapeAttr(value) {
  return String(value ?? "")
    .replaceAll("&", "\u0026amp;")
    .replaceAll('"', "\u0026quot;")
    .replaceAll("<", "\u0026lt;");
}
function escapeText(value) {
  return String(value ?? "").replaceAll("&", "\u0026amp;").replaceAll("<", "\u0026lt;");
}

function readForm() {
  for (const input of root.querySelectorAll("[data-setting]")) {
    data.settings[input.dataset.setting] = input.value;
  }
  root.querySelectorAll(".project[data-index]").forEach((block) => {
    const project = data.projects[Number(block.dataset.index)];
    for (const input of block.querySelectorAll("[data-field]")) {
      if (input.dataset.field === "file") {
        if (input.files[0]) project._file = input.files[0];
      } else project[input.dataset.field] = input.value;
    }
  });
  root.querySelectorAll("[data-quote]").forEach((block) => {
    const item = data.testimonials[Number(block.dataset.quote)];
    for (const input of block.querySelectorAll("[data-q]")) item[input.dataset.q] = input.value;
  });
  const hero = root.querySelector("#hero");
  if (hero && hero.files[0]) data._hero = hero.files[0];
}

async function compress(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

async function github(path, method, body) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) throw new Error("Paste the GitHub token first. It is the one-time step above.");
  const response = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.message || "GitHub refused the save.");
  return json;
}

async function putFile(path, bytes, message) {
  let sha;
  try {
    sha = (await github(path, "GET")).sha;
  } catch (error) {
    if (!/not found/i.test(error.message)) throw error;
  }
  let binary = "";
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < view.length; i += 1) binary += String.fromCharCode(view[i]);
  await github(path, "PUT", {
    message,
    content: btoa(binary),
    branch: "main",
    sha,
  });
}

async function save() {
  readForm();
  root.querySelector("#err").textContent = "";
  root.querySelector("#ok").textContent = "Saving…";
  if (data._hero) {
    const file = await compress(data._hero);
    const path = `media/uploads/hero-${Date.now()}.jpg`;
    await putFile(path, await file.arrayBuffer(), "Update cover photo");
    data.settings.heroImage = path;
    delete data._hero;
  }
  for (const project of data.projects) {
    if (!project._file) continue;
    const file = await compress(project._file);
    const path = `media/uploads/${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`;
    await putFile(path, await file.arrayBuffer(), "Add a project photo");
    project.image = path;
    delete project._file;
  }
  const clean = {
    settings: data.settings,
    categories: data.categories,
    projects: data.projects.map(({ _file, ...project }) => project),
    testimonials: data.testimonials,
  };
  const encoded = new TextEncoder().encode(JSON.stringify(clean, null, 2));
  await putFile("data/portfolio.json", encoded, "Update the portfolio from Studio");
  data = clean;
  root.querySelector("#ok").textContent = "Saved. Refresh the site in about a minute and the new photos will be there.";
}

fetch("data/portfolio.json", { cache: "no-store" })
  .then((response) => response.json())
  .then((json) => {
    data = json;
    if (sessionStorage.getItem(SESSION_KEY) === "1") draw();
    else drawLock();
  })
  .catch(() => {
    root.innerHTML = `<h1>Studio</h1><p class="error">The portfolio file did not load.</p>`;
  });
