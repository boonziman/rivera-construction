import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { compressImage } from "@/lib/compress-image";
import {
  addCategory,
  changePasscode,
  checkPasscode,
  deleteCategory,
  deleteProject,
  deleteTestimonial,
  getPortfolio,
  reorderProjects,
  saveCategory,
  saveProject,
  saveSettings,
  saveTestimonial,
  setHeroImage,
} from "@/lib/portfolio.functions";
import {
  groupCategories,
  needsRealContact,
  projectsIn,
  type Category,
  type Portfolio,
  type Project,
  type Settings,
  type Testimonial,
} from "@/lib/portfolio-types";

const KEY = "rivera-studio-key";

export const Route = createFileRoute("/admin")({
  loader: () => getPortfolio(),
  component: AdminPage,
});

function messageFrom(err: unknown) {
  if (err instanceof Error && err.message) return err.message;
  return "That did not save. Try again.";
}

function AdminPage() {
  const data = Route.useLoaderData();
  const [phase, setPhase] = useState<"checking" | "locked" | "open">("checking");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY) ?? "";
    if (!saved) {
      setPhase("locked");
      return;
    }
    void checkPasscode({ data: { passcode: saved } })
      .then(() => {
        setPasscode(saved);
        setPhase("open");
      })
      .catch(() => {
        sessionStorage.removeItem(KEY);
        setPhase("locked");
      });
  }, []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const next = String(form.get("key") ?? "");
    try {
      await checkPasscode({ data: { passcode: next } });
      sessionStorage.setItem(KEY, next);
      setPasscode(next);
      setPhase("open");
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  if (phase !== "open") {
    return (
      <main className="grid min-h-svh place-items-center bg-paper px-5">
        <form onSubmit={(event) => void unlock(event)} className="w-full max-w-sm">
          <p className="text-sm uppercase tracking-widest text-copper">{data.settings.companyName}</p>
          <h1 className="mt-2 font-serif text-5xl">Studio</h1>
          <p className="mt-3 text-muted">
            This is where the portfolio gets edited. Visitors never see this page.
          </p>
          {phase === "checking" ? <p className="mt-6 text-sm text-muted">Checking the key…</p> : null}
          {phase === "locked" ? (
            <>
              <label className="mt-6 block text-sm" htmlFor="studio-key">
                Studio key
              </label>
              <input
                id="studio-key"
                name="key"
                type="password"
                autoComplete="current-password"
                autoCapitalize="off"
                className={fieldClass}
                required
              />
              {error ? <p className="mt-2 text-sm text-copper">{error}</p> : null}
              <button
                type="submit"
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-copper font-medium text-on-copper"
              >
                Open studio
              </button>
              <details className="mt-5 text-sm text-muted">
                <summary className="inline-flex h-11 items-center">First time opening Studio?</summary>
                <p className="mt-1">
                  The starter key is <span className="font-medium text-ink">rivera</span>. Change it in the
                  Key tab once you are in, before you share the site.
                </p>
              </details>
            </>
          ) : null}
        </form>
      </main>
    );
  }

  return (
    <Shell settings={data.settings} title={`Studio · ${data.settings.companyName}`} showBar={false}>
      <Studio
        data={data}
        passcode={passcode}
        onPasscode={(next) => {
          sessionStorage.setItem(KEY, next);
          setPasscode(next);
        }}
      />
    </Shell>
  );
}

const fieldClass =
  "mt-1 min-h-11 w-full rounded-xl bg-paper px-3 text-base text-ink outline outline-1 -outline-offset-1 outline-ink/15";

function Studio({
  data,
  passcode,
  onPasscode,
}: {
  data: Portfolio;
  passcode: string;
  onPasscode: (next: string) => void;
}) {
  const [tab, setTab] = useState<"details" | "projects" | "quotes" | "key">("details");
  const tabs = [
    ["details", "Details"],
    ["projects", "Photos"],
    ["quotes", "Quotes"],
    ["key", "Key"],
  ] as const;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm uppercase tracking-widest text-copper">Studio</p>
      <h1 className="mt-2 font-serif text-4xl">Edit the portfolio</h1>
      {needsRealContact(data.settings) ? (
        <p className="mt-4 bg-paper-2 px-4 py-3 text-sm">
          The phone, email, and license on the public page are still samples. Replace them in Details
          before you share the site. The photos are stand-ins too — add the real jobs under Photos.
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Changes show up on the portfolio as soon as they save. The photos already here are stand-ins until
          you replace them.
        </p>
      )}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={
              "inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm " +
              (tab === id ? "bg-ink text-on-ink" : "bg-paper-2 text-ink")
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-8">
        {tab === "details" ? <DetailsForm settings={data.settings} passcode={passcode} /> : null}
        {tab === "projects" ? (
          <ProjectsPanel data={data} passcode={passcode} />
        ) : null}
        {tab === "quotes" ? <QuotesPanel items={data.testimonials} passcode={passcode} /> : null}
        {tab === "key" ? <KeyForm passcode={passcode} onPasscode={onPasscode} /> : null}
      </div>
    </div>
  );
}

function DetailsForm({ settings, passcode }: { settings: Settings; passcode: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [heroImage, setHeroImage] = useState(settings.heroImage);

  useEffect(() => {
    setHeroImage(settings.heroImage);
  }, [settings.heroImage]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const form = new FormData(event.currentTarget);
    try {
      await saveSettings({
        data: {
          passcode,
          companyName: String(form.get("companyName") ?? ""),
          tagline: String(form.get("tagline") ?? ""),
          phone: String(form.get("phone") ?? ""),
          email: String(form.get("email") ?? ""),
          serviceArea: String(form.get("serviceArea") ?? ""),
          licenseNumber: String(form.get("licenseNumber") ?? ""),
          licenseNote: String(form.get("licenseNote") ?? ""),
          yearsLabel: String(form.get("yearsLabel") ?? ""),
          about: String(form.get("about") ?? ""),
          addressLine: String(form.get("addressLine") ?? ""),
          hours: String(form.get("hours") ?? ""),
          heroImage,
          heroVideo: String(form.get("heroVideo") ?? ""),
        },
      });
      await router.invalidate();
      setStatus("Saved.");
    } catch (err) {
      setStatus(messageFrom(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
      <Field label="Company name" name="companyName" defaultValue={settings.companyName} />
      <Field label="Tagline" name="tagline" defaultValue={settings.tagline} />
      <Field label="Phone" name="phone" defaultValue={settings.phone} />
      <Field label="Email" name="email" defaultValue={settings.email} />
      <Field label="Service area" name="serviceArea" defaultValue={settings.serviceArea} />
      <Field label="Address line" name="addressLine" defaultValue={settings.addressLine} />
      <Field label="Hours" name="hours" defaultValue={settings.hours} />
      <Field label="License number" name="licenseNumber" defaultValue={settings.licenseNumber} />
      <p className="-mt-2 text-sm text-muted">Put the real CSLB number here. It shows on the portfolio.</p>
      <Field label="License line" name="licenseNote" defaultValue={settings.licenseNote} />
      <Field label="Area label" name="yearsLabel" defaultValue={settings.yearsLabel} />
      <label className="block text-sm">
        About
        <textarea name="about" defaultValue={settings.about} rows={5} className={fieldClass} />
      </label>
      <label className="block text-sm">
        Walkthrough video link
        <input name="heroVideo" defaultValue={settings.heroVideo} className={fieldClass} placeholder="YouTube, Vimeo, or /work/walkthrough.mp4" />
      </label>
      <p className="text-sm text-muted">
        Phone videos are too large to store here. Put the clip on YouTube — unlisted is fine — and paste the link.
      </p>
      <div>
        <p className="text-sm">Cover photo</p>
        <img src={heroImage} alt="" className="mt-2 aspect-[3/2] w-full object-cover outline outline-1 -outline-offset-1 outline-ink/10" />
        <label className="mt-3 inline-flex h-12 cursor-pointer items-center rounded-full bg-paper-2 px-4 text-sm font-medium">
          Replace cover
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void compressImage(file)
                .then(setHeroImage)
                .catch((err: unknown) => setStatus(messageFrom(err)));
            }}
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 items-center rounded-full bg-ink px-5 font-medium text-on-ink disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save details"}
      </button>
      {status ? <p className="text-sm">{status}</p> : null}
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input name={name} defaultValue={defaultValue} className={fieldClass} />
    </label>
  );
}

function ProjectsPanel({ data, passcode }: { data: Portfolio; passcode: string }) {
  const groups = groupCategories(data.categories);
  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <section key={group.name}>
          <h2 className="font-serif text-2xl">{group.name}</h2>
          <div className="mt-4 space-y-6">
            {group.categories.map((category) => (
              <CategoryBlock
                key={category.slug}
                category={category}
                projects={projectsIn(data.projects, category.slug)}
                categories={data.categories}
                passcode={passcode}
              />
            ))}
          </div>
        </section>
      ))}
      <AddTrade passcode={passcode} />
    </div>
  );
}

function CategoryBlock({
  category,
  projects,
  categories,
  passcode,
}: {
  category: Category;
  projects: Project[];
  categories: Category[];
  passcode: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  async function saveMeta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("");
    try {
      await saveCategory({
        data: {
          passcode,
          slug: category.slug,
          name: String(form.get("name") ?? ""),
          blurb: String(form.get("blurb") ?? ""),
        },
      });
      await router.invalidate();
      setStatus("Trade updated.");
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setStatus("");
    try {
      let order = projects.reduce((max, project) => Math.max(max, project.sortOrder), 0);
      for (let i = 0; i < files.length; i += 1) {
        setStatus(`Adding photo ${i + 1} of ${files.length}…`);
        const image = await compressImage(files[i]);
        order += 10;
        const title = files[i].name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 80) || "New photo";
        await saveProject({
          data: {
            passcode,
            id: `p-${crypto.randomUUID()}`,
            categorySlug: category.slug,
            title,
            caption: "",
            location: "",
            image,
            videoUrl: "",
            featured: false,
            sortOrder: order,
          },
        });
      }
      await router.invalidate();
      setStatus("Photos added. Open one to add a caption.");
    } catch (err) {
      setStatus(messageFrom(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeTrade() {
    setStatus("");
    try {
      await deleteCategory({ data: { passcode, slug: category.slug } });
      await router.invalidate();
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  return (
    <div className="bg-paper-2 p-4">
      <form onSubmit={(event) => void saveMeta(event)} className="space-y-3">
        <label className="block text-sm">
          Trade name
          <input name="name" defaultValue={category.name} className={fieldClass} />
        </label>
        <label className="block text-sm">
          Short description
          <textarea name="blurb" defaultValue={category.blurb} rows={2} className={fieldClass} />
        </label>
        <button type="submit" className="inline-flex h-11 items-center rounded-full bg-ink px-4 text-sm text-on-ink">
          Save text
        </button>
      </form>
      <div className="mt-4 space-y-3">
        {projects.map((project, index) => (
          <article key={project.id} className="bg-paper p-3 shadow-card">
            <button
              type="button"
              onClick={() => setOpenId(openId === project.id ? null : project.id)}
              className="flex w-full items-center gap-3 text-left"
            >
              <img src={project.image} alt="" className="size-16 object-cover" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{project.title}</span>
                <span className="block text-sm text-muted">{project.location || "No location yet"}</span>
              </span>
            </button>
            {openId === project.id ? (
              <ProjectEditor
                project={project}
                categories={categories}
                passcode={passcode}
                canEarlier={index > 0}
                canLater={index < projects.length - 1}
                onMove={(dir) => void moveProject(projects, index, dir, passcode, router, setStatus)}
              />
            ) : null}
          </article>
        ))}
      </div>
      <label className="mt-4 inline-flex h-12 cursor-pointer items-center rounded-full bg-copper px-4 text-sm font-medium text-on-copper">
        {busy ? "Adding…" : "Add photos"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            void addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
      {projects.length === 0 ? (
        <button type="button" onClick={() => void removeTrade()} className="ml-3 text-sm text-muted">
          Delete this empty trade
        </button>
      ) : null}
      {status ? <p className="mt-3 text-sm">{status}</p> : null}
    </div>
  );
}

async function moveProject(
  projects: Project[],
  index: number,
  dir: -1 | 1,
  passcode: string,
  router: ReturnType<typeof useRouter>,
  setStatus: (value: string) => void,
) {
  const ids = projects.map((project) => project.id);
  const next = index + dir;
  if (next < 0 || next >= ids.length) return;
  const swap = ids[index];
  ids[index] = ids[next];
  ids[next] = swap;
  try {
    await reorderProjects({ data: { passcode, ids } });
    await router.invalidate();
  } catch (err) {
    setStatus(messageFrom(err));
  }
}

function ProjectEditor({
  project,
  categories,
  passcode,
  canEarlier,
  canLater,
  onMove,
}: {
  project: Project;
  categories: Category[];
  passcode: string;
  canEarlier: boolean;
  canLater: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  const router = useRouter();
  const [image, setImage] = useState(project.image);
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("");
    try {
      await saveProject({
        data: {
          passcode,
          id: project.id,
          categorySlug: String(form.get("categorySlug") ?? project.categorySlug),
          title: String(form.get("title") ?? ""),
          caption: String(form.get("caption") ?? ""),
          location: String(form.get("location") ?? ""),
          image,
          videoUrl: String(form.get("videoUrl") ?? ""),
          featured: form.get("featured") === "on",
          sortOrder: project.sortOrder,
        },
      });
      await router.invalidate();
      setStatus("Saved.");
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="mt-3 space-y-3">
      <label className="block text-sm">
        Title
        <input name="title" defaultValue={project.title} className={fieldClass} required />
      </label>
      <label className="block text-sm">
        Neighborhood
        <input name="location" defaultValue={project.location} className={fieldClass} />
      </label>
      <label className="block text-sm">
        Caption
        <textarea name="caption" defaultValue={project.caption} rows={3} className={fieldClass} />
      </label>
      <label className="block text-sm">
        Trade
        <select name="categorySlug" defaultValue={project.categorySlug} className={fieldClass}>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Video link
        <input name="videoUrl" defaultValue={project.videoUrl} className={fieldClass} placeholder="https://youtube.com/watch?v=…" />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={project.featured} className="size-4" />
        Show in Selected jobs on the front page
      </label>
      <label className="inline-flex h-11 cursor-pointer items-center text-sm font-medium text-copper">
        Replace photo
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            void compressImage(file)
              .then(setImage)
              .catch((err: unknown) => setStatus(messageFrom(err)));
          }}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="inline-flex h-11 items-center rounded-full bg-ink px-4 text-sm text-on-ink">
          Save photo
        </button>
        <button
          type="button"
          disabled={!canEarlier}
          onClick={() => onMove(-1)}
          className="inline-flex h-11 items-center rounded-full bg-paper-2 px-4 text-sm disabled:opacity-40"
        >
          Earlier
        </button>
        <button
          type="button"
          disabled={!canLater}
          onClick={() => onMove(1)}
          className="inline-flex h-11 items-center rounded-full bg-paper-2 px-4 text-sm disabled:opacity-40"
        >
          Later
        </button>
        <button
          type="button"
          onClick={() => {
            setStatus("");
            void setHeroImage({ data: { passcode, image } })
              .then(() => router.invalidate())
              .then(() => setStatus("Set as the cover."))
              .catch((err: unknown) => setStatus(messageFrom(err)));
          }}
          className="inline-flex h-11 items-center rounded-full bg-paper-2 px-4 text-sm"
        >
          Use as cover
        </button>
      </div>
      {confirming ? (
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex h-11 items-center rounded-full bg-copper px-4 text-sm text-on-copper"
            onClick={() => {
              void deleteProject({ data: { passcode, id: project.id } })
                .then(() => router.invalidate())
                .catch((err: unknown) => setStatus(messageFrom(err)));
            }}
          >
            Delete photo
          </button>
          <button type="button" className="inline-flex h-11 items-center px-3 text-sm" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" className="text-sm text-muted" onClick={() => setConfirming(true)}>
          Delete this photo
        </button>
      )}
      {status ? <p className="text-sm">{status}</p> : null}
    </form>
  );
}

function AddTrade({ passcode }: { passcode: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const group = String(form.get("groupName") ?? "Other");
    if (group !== "Living" && group !== "Site" && group !== "Structure" && group !== "Other") return;
    try {
      await addCategory({
        data: {
          passcode,
          name: String(form.get("name") ?? ""),
          blurb: String(form.get("blurb") ?? ""),
          groupName: group,
        },
      });
      event.currentTarget.reset();
      await router.invalidate();
      setStatus("Trade added.");
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="space-y-3 border-t border-line pt-6">
      <h2 className="font-serif text-2xl">Add a trade</h2>
      <label className="block text-sm">
        Name
        <input name="name" required className={fieldClass} />
      </label>
      <label className="block text-sm">
        Description
        <input name="blurb" className={fieldClass} />
      </label>
      <label className="block text-sm">
        Group
        <select name="groupName" className={fieldClass} defaultValue="Other">
          <option>Living</option>
          <option>Site</option>
          <option>Structure</option>
          <option>Other</option>
        </select>
      </label>
      <button type="submit" className="inline-flex h-11 items-center rounded-full bg-ink px-4 text-sm text-on-ink">
        Add trade
      </button>
      {status ? <p className="text-sm">{status}</p> : null}
    </form>
  );
}

function QuotesPanel({ items, passcode }: { items: Testimonial[]; passcode: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");

  async function save(event: FormEvent<HTMLFormElement>, item?: Testimonial) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await saveTestimonial({
        data: {
          passcode,
          id: item?.id ?? `t-${crypto.randomUUID()}`,
          quote: String(form.get("quote") ?? ""),
          clientName: String(form.get("clientName") ?? ""),
          detail: String(form.get("detail") ?? ""),
          sortOrder: item?.sortOrder ?? (items.at(-1)?.sortOrder ?? 0) + 10,
        },
      });
      if (!item) event.currentTarget.reset();
      await router.invalidate();
      setStatus("Saved.");
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  return (
    <div className="space-y-6">
      {items.map((item) => (
        <form key={item.id} onSubmit={(event) => void save(event, item)} className="space-y-3 bg-paper-2 p-4">
          <label className="block text-sm">
            Quote
            <textarea name="quote" defaultValue={item.quote} rows={3} className={fieldClass} required />
          </label>
          <label className="block text-sm">
            Name
            <input name="clientName" defaultValue={item.clientName} className={fieldClass} required />
          </label>
          <label className="block text-sm">
            Job
            <input name="detail" defaultValue={item.detail} className={fieldClass} />
          </label>
          <div className="flex gap-3">
            <button type="submit" className="inline-flex h-11 items-center rounded-full bg-ink px-4 text-sm text-on-ink">
              Save quote
            </button>
            <button
              type="button"
              className="text-sm text-muted"
              onClick={() => {
                void deleteTestimonial({ data: { passcode, id: item.id } })
                  .then(() => router.invalidate())
                  .catch((err: unknown) => setStatus(messageFrom(err)));
              }}
            >
              Delete
            </button>
          </div>
        </form>
      ))}
      <form onSubmit={(event) => void save(event)} className="space-y-3 border-t border-line pt-6">
        <h2 className="font-serif text-2xl">Add a quote</h2>
        <label className="block text-sm">
          Quote
          <textarea name="quote" rows={3} className={fieldClass} required />
        </label>
        <label className="block text-sm">
          Name
          <input name="clientName" className={fieldClass} required />
        </label>
        <label className="block text-sm">
          Job
          <input name="detail" className={fieldClass} placeholder="Kitchen, Culver City" />
        </label>
        <button type="submit" className="inline-flex h-11 items-center rounded-full bg-copper px-4 text-sm text-on-copper">
          Add quote
        </button>
      </form>
      {status ? <p className="text-sm">{status}</p> : null}
    </div>
  );
}

function KeyForm({ passcode, onPasscode }: { passcode: string; onPasscode: (next: string) => void }) {
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = String(form.get("next") ?? "");
    const again = String(form.get("again") ?? "");
    if (next !== again) {
      setStatus("Those keys do not match.");
      return;
    }
    try {
      await changePasscode({ data: { passcode, next } });
      onPasscode(next);
      event.currentTarget.reset();
      setStatus("Key changed. This browser will remember it until you close the tab.");
    } catch (err) {
      setStatus(messageFrom(err));
    }
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="max-w-sm space-y-3">
      <h2 className="font-serif text-3xl">Studio key</h2>
      <p className="text-sm text-muted">
        Anyone with this key can change the portfolio. Pick something he will remember, and do not put
        the key on anything you hand to a client.
      </p>
      <label className="block text-sm">
        New key
        <input name="next" type="password" minLength={4} required className={fieldClass} autoComplete="new-password" />
      </label>
      <label className="block text-sm">
        Repeat it
        <input name="again" type="password" minLength={4} required className={fieldClass} autoComplete="new-password" />
      </label>
      <button type="submit" className="inline-flex h-12 items-center rounded-full bg-copper px-5 font-medium text-on-copper">
        Change key
      </button>
      {status ? <p className="text-sm">{status}</p> : null}
    </form>
  );
}
