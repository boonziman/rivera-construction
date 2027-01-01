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
function escapeAttr(value) {
  return String(value ?? "")
    .replaceAll("&", "\u0026amp;")
    .replaceAll('"', "\u0026quot;")
    .replaceAll("<", "\u0026lt;");
}
function escapeText(value) {
  return String(value ?? "").replaceAll("&", "\u0026amp;").replaceAll("<", "\u0026lt;");
}
function photoSrc(path) {
  if (!path) return "";
  if (/^https?:|^blob:|^media\//.test(path)) return path;
  return "media/" + String(path).split("/").pop();
}

function drawLock() {
  root.innerHTML = `
    <p class="kicker">Studio</p>
    <h1>Open the workshop.</h1>
    <p class="lede">Type the passcode, then you can change the phone number and the photos.</p>
    <label class="stack">Passcode
      <input id="pass" type="password" autocomplete="current-password" inputmode="text">
    </label>
    <button class="big copper" id="open" type="button">Open</button>
    <p class="error" id="err"></p>`;
  const go = async () => {
    const key = root.querySelector("#pass").value;
    if ((await sha256(key)) !== PASS_HASH) {
      root.querySelector("#err").textContent = "That passcode is not right.";
      return;
    }
    sessionStorage.setItem(SESSION_KEY, "1");
    draw();
  };
  root.querySelector("#open").addEventListener("click", go);
  root.querySelector("#pass").addEventListener("keydown", (event) => {
    if (event.key === "Enter") go();
  });
}

function draw() {
  const connected = Boolean(localStorage.getItem(TOKEN_KEY));
  const settings = data.settings;
  const jobs = data.projects
    .map((project, index) => {
      const preview = project._photoUrl || photoSrc(project.image);
      const videoNote = project._videoName
        ? `<p class="ready">${escapeText(project._videoName)} is ready to save.</p>`
        : project.videoUrl
          ? `<p class="ready">A video is already on this job.</p>`
          : "";
      const photoNote = project._photoName
        ? `<p class="ready">${escapeText(project._photoName)} is ready to save.</p>`
        : "";
      return `<article class="job" data-index="${index}">
        <img src="${escapeAttr(preview)}" alt="">
        <label class="stack">What is this job?
          <input data-field="title" value="${escapeAttr(project.title)}">
        </label>
        <label class="stack">Neighborhood
          <input data-field="location" value="${escapeAttr(project.location)}">
        </label>
        <label class="stack">One sentence about it
          <input data-field="caption" value="${escapeAttr(project.caption)}">
        </label>
        <label class="stack">Which page is it on?
          <select data-field="categorySlug">
            ${data.categories
              .map(
                (item) =>
                  `<option value="${item.slug}" ${item.slug === project.categorySlug ? "selected" : ""}>${escapeText(item.name)}</option>`,
              )
              .join("")}
          </select>
        </label>
        <div class="uploads">
          <label class="big dark">Upload a photo
            <input data-file="photo" type="file" accept="image/*">
          </label>
          <label class="big dark">Upload a video
            <input data-file="video" type="file" accept="video/*">
          </label>
        </div>
        ${photoNote}
        ${videoNote}
        <button class="text-btn" type="button" data-remove="${index}">Remove this job</button>
      </article>`;
    })
    .join("");

  root.innerHTML = `
    <p class="kicker">Studio</p>
    <h1>Change what clients see.</h1>
    ${
      connected
        ? `<p class="ready" id="connect-note">This phone is connected. You can edit, then press Save.</p>`
        : `<section class="connect">
            <h2>Connect this phone first.</h2>
            <p class="lede">Paste the key you just made on GitHub. Then press the button right under the box.</p>
            <input id="token" type="text" autocomplete="off" spellcheck="false" placeholder="Paste the key here">
            <button class="big copper" id="connect" type="button">Connect this phone</button>
            <p class="error" id="connect-err"></p>
            <p class="ready" id="connect-ok"></p>
          </section>`
    }
    <section class="panel">
      <h2>The phone number</h2>
      <label class="stack">Number clients call
        <input data-setting="phone" value="${escapeAttr(settings.phone)}" inputmode="tel">
      </label>
      <label class="stack">Email
        <input data-setting="email" value="${escapeAttr(settings.email)}" inputmode="email">
      </label>
      <label class="stack">License number
        <input data-setting="licenseNumber" value="${escapeAttr(settings.licenseNumber)}">
      </label>
      <label class="stack">Short line under the name
        <input data-setting="tagline" value="${escapeAttr(settings.tagline)}">
      </label>
    </section>
    <section class="panel">
      <h2>The jobs</h2>
      <p class="lede">Each card is one photo on the site. Upload a new photo or video, then save.</p>
      ${jobs}
      <button class="big dark" id="add" type="button">Add a job</button>
    </section>
    <div class="savebar">
      <button class="big copper" id="save" type="button">Save changes</button>
      <p class="error" id="err"></p>
      <p class="ready" id="ok"></p>
    </div>`;

  const connect = root.querySelector("#connect");
  if (connect) {
    connect.addEventListener("click", () => {
      const value = root.querySelector("#token").value.trim();
      const err = root.querySelector("#connect-err");
      const ok = root.querySelector("#connect-ok");
      err.textContent = "";
      ok.textContent = "";
      if (value.length < 20) {
        err.textContent = "That box is empty, or the key is too short. Paste the whole key.";
        return;
      }
      localStorage.setItem(TOKEN_KEY, value);
      ok.textContent = "Connected. You can edit the jobs below.";
      draw();
    });
  }

  root.querySelectorAll('input[type="file"]').forEach((input) => {
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      readForm();
      const project = data.projects[Number(input.closest(".job").dataset.index)];
      if (input.dataset.file === "photo") {
        if (project._photoUrl) URL.revokeObjectURL(project._photoUrl);
        project._photo = file;
        project._photoName = file.name;
        project._photoUrl = URL.createObjectURL(file);
      } else {
        if (file.size > 8 * 1024 * 1024) {
          root.querySelector("#err").textContent = "That video is too big. Use one under 8 MB.";
          return;
        }
        project._video = file;
        project._videoName = file.name;
      }
      draw();
    });
  });

  root.querySelector("#add").addEventListener("click", () => {
    readForm();
    data.projects.push({
      categorySlug: data.categories[0].slug,
      title: "New job",
      caption: "",
      location: "",
      image: data.settings.heroImage,
      videoUrl: "",
    });
    draw();
  });
  root.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      readForm();
      data.projects.splice(Number(button.dataset.remove), 1);
      draw();
    });
  });
  root.querySelector("#save").addEventListener("click", () => {
    save().catch((error) => {
      root.querySelector("#ok").textContent = "";
      root.querySelector("#err").textContent = error.message || "That did not save.";
    });
  });
}

function readForm() {
  for (const input of root.querySelectorAll("[data-setting]")) {
    data.settings[input.dataset.setting] = input.value.trim();
  }
  root.querySelectorAll(".job").forEach((block) => {
    const project = data.projects[Number(block.dataset.index)];
    if (!project) return;
    for (const input of block.querySelectorAll("[data-field]")) {
      project[input.dataset.field] = input.value.trim();
    }
  });
}

async function compress(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  bitmap.close();
  return blob;
}

async function github(path, method, body) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) throw new Error("Connect this phone first. Paste the key and press Connect.");
  const response = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = json.message || "GitHub refused the save.";
    if (response.status === 401) throw new Error("That key was not accepted. Paste it again and press Connect.");
    throw new Error(message);
  }
  return json;
}

async function putFile(path, bytes, message) {
  let sha;
  const existing = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
      Accept: "application/vnd.github+json",
    },
  });
  if (existing.ok) sha = (await existing.json()).sha;
  let binary = "";
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const chunk = 0x8000;
  for (let i = 0; i < view.length; i += chunk) {
    binary += String.fromCharCode(...view.subarray(i, i + chunk));
  }
  await github(path, "PUT", { message, content: btoa(binary), branch: "main", sha });
}

async function save() {
  readForm();
  const err = root.querySelector("#err");
  const ok = root.querySelector("#ok");
  err.textContent = "";
  ok.textContent = "Saving…";
  for (const project of data.projects) {
    if (project._photo) {
      const blob = await compress(project._photo);
      const path = `media/uploads/${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`;
      await putFile(path, await blob.arrayBuffer(), "Add a photo");
      project.image = path;
      delete project._photo;
      delete project._photoName;
      delete project._photoUrl;
    }
    if (project._video) {
      const path = `media/uploads/${Date.now()}-${Math.random().toString(16).slice(2)}.mp4`;
      await putFile(path, await project._video.arrayBuffer(), "Add a video");
      project.videoUrl = path;
      delete project._video;
      delete project._videoName;
    }
  }
  const clean = {
    settings: data.settings,
    categories: data.categories,
    projects: data.projects.map((project) => ({
      categorySlug: project.categorySlug,
      title: project.title,
      caption: project.caption,
      location: project.location,
      image: project.image,
      videoUrl: project.videoUrl || "",
    })),
    testimonials: data.testimonials,
  };
  await putFile("data/portfolio.json", new TextEncoder().encode(JSON.stringify(clean, null, 2)), "Update the portfolio");
  data = clean;
  ok.textContent = "Saved. The live site updates in about a minute.";
}

fetch("data/portfolio.json", { cache: "no-store" })
  .then((response) => response.json())
  .then((json) => {
    data = json;
    if (sessionStorage.getItem(SESSION_KEY) === "1") draw();
    else drawLock();
  })
  .catch(() => {
    root.innerHTML = `<h1>Studio</h1><p class="error">The portfolio did not load. Refresh the page.</p>`;
  });
