import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import type { Category, Portfolio, Project, Settings, Testimonial } from "@/lib/portfolio-types";
import { assertVideoUrl } from "@/lib/video";

const passcode = z.string().trim().min(1).max(80);
const idSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
const slugSchema = z.string().regex(/^[a-z0-9-]{1,60}$/);

function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? "Check that form and try again.");
  }
  return result.data;
}

async function hashPasscode(value: string) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(value).digest("hex");
}

async function assertPasscode(pass: string) {
  const sql = await getSql();
  const rows = await sql<{ passcode_hash: string }>`
    select passcode_hash from settings where id = 1
  `;
  const expected = rows[0]?.passcode_hash ?? "";
  const actual = await hashPasscode(pass);
  const { timingSafeEqual } = await import("node:crypto");
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("That studio key does not match.");
  }
  return sql;
}

function assertImage(image: string) {
  if (image.startsWith("/work/") && !image.includes("..") && image.length < 200) return;
  if (
    /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(image) &&
    image.length <= 1_200_000
  ) {
    return;
  }
  throw new Error("That photo could not be saved. Try a smaller JPEG.");
}

type SettingsRow = {
  company_name: string;
  tagline: string;
  phone: string;
  email: string;
  service_area: string;
  license_number: string;
  license_note: string;
  years_label: string;
  about: string;
  address_line: string;
  hours: string;
  hero_image: string;
  hero_video: string;
};

function mapSettings(row: SettingsRow): Settings {
  return {
    companyName: row.company_name,
    tagline: row.tagline,
    phone: row.phone,
    email: row.email,
    serviceArea: row.service_area,
    licenseNumber: row.license_number,
    licenseNote: row.license_note,
    yearsLabel: row.years_label,
    about: row.about,
    addressLine: row.address_line,
    hours: row.hours,
    heroImage: row.hero_image,
    heroVideo: row.hero_video,
  };
}

async function readPortfolio(): Promise<Portfolio> {
  const sql = await getSql();
  const settingsRows = await sql<SettingsRow>`
    select company_name, tagline, phone, email, service_area, license_number, license_note,
           years_label, about, address_line, hours, hero_image, hero_video
    from settings where id = 1
  `;
  const settings = settingsRows[0];
  if (!settings) throw new Error("Portfolio is not ready yet.");
  const categories = await sql<Category>`
    select slug, name, blurb, sort_order as "sortOrder", group_name as "groupName"
    from categories order by sort_order asc
  `;
  const projects = await sql<Project>`
    select id, category_slug as "categorySlug", title, caption, location, image,
           video_url as "videoUrl", featured, sort_order as "sortOrder"
    from projects order by sort_order asc, title asc
  `;
  const testimonials = await sql<Testimonial>`
    select id, quote, client_name as "clientName", detail, sort_order as "sortOrder"
    from testimonials order by sort_order asc
  `;
  return {
    settings: mapSettings(settings),
    categories,
    projects: projects.map((project) => ({ ...project, featured: Boolean(project.featured) })),
    testimonials,
  };
}

export const getPortfolio = createServerFn({ method: "GET" }).handler(async (): Promise<Portfolio> => {
  return readPortfolio();
});

const passSchema = z.object({ passcode });

export const checkPasscode = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(passSchema, input))
  .handler(async ({ data }) => {
    await assertPasscode(data.passcode);
    return { ok: true as const };
  });

const settingsSchema = z.object({
  passcode,
  companyName: z.string().trim().min(1, "Add the company name.").max(80),
  tagline: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(7, "Add a phone number.").max(40),
  email: z.string().trim().max(120),
  serviceArea: z.string().trim().max(120),
  licenseNumber: z.string().trim().max(40),
  licenseNote: z.string().trim().max(160),
  yearsLabel: z.string().trim().max(80),
  about: z.string().trim().max(1200),
  addressLine: z.string().trim().max(160),
  hours: z.string().trim().max(120),
  heroImage: z.string().min(1).max(1_200_000),
  heroVideo: z.string().trim().max(400),
});

export const saveSettings = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(settingsSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    assertImage(data.heroImage);
    assertVideoUrl(data.heroVideo);
    await sql`
      update settings set
        company_name = ${data.companyName},
        tagline = ${data.tagline},
        phone = ${data.phone},
        email = ${data.email},
        service_area = ${data.serviceArea},
        license_number = ${data.licenseNumber},
        license_note = ${data.licenseNote},
        years_label = ${data.yearsLabel},
        about = ${data.about},
        address_line = ${data.addressLine},
        hours = ${data.hours},
        hero_image = ${data.heroImage},
        hero_video = ${data.heroVideo}
      where id = 1
    `;
    return { ok: true as const };
  });

const heroSchema = z.object({
  passcode,
  image: z.string().min(1).max(1_200_000),
});

export const setHeroImage = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(heroSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    assertImage(data.image);
    await sql`update settings set hero_image = ${data.image} where id = 1`;
    return { ok: true as const };
  });

const projectSchema = z.object({
  passcode,
  id: idSchema,
  categorySlug: slugSchema,
  title: z.string().trim().min(1, "Add a title.").max(120),
  caption: z.string().trim().max(600),
  location: z.string().trim().max(80),
  image: z.string().min(1).max(1_200_000),
  videoUrl: z.string().trim().max(400),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const saveProject = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(projectSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    assertImage(data.image);
    assertVideoUrl(data.videoUrl);
    const cats = await sql<{ slug: string }>`select slug from categories where slug = ${data.categorySlug}`;
    if (!cats[0]) throw new Error("Pick a trade for this photo.");
    await sql`
      insert into projects (id, category_slug, title, caption, location, image, video_url, featured, sort_order)
      values (
        ${data.id}, ${data.categorySlug}, ${data.title}, ${data.caption}, ${data.location},
        ${data.image}, ${data.videoUrl}, ${data.featured}, ${data.sortOrder}
      )
      on conflict (id) do update set
        category_slug = excluded.category_slug,
        title = excluded.title,
        caption = excluded.caption,
        location = excluded.location,
        image = excluded.image,
        video_url = excluded.video_url,
        featured = excluded.featured,
        sort_order = excluded.sort_order
    `;
    return { ok: true as const };
  });

const deleteSchema = z.object({ passcode, id: idSchema });

export const deleteProject = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(deleteSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    await sql`delete from projects where id = ${data.id}`;
    return { ok: true as const };
  });

const reorderSchema = z.object({
  passcode,
  ids: z.array(idSchema).min(1).max(200),
});

export const reorderProjects = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(reorderSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    for (let i = 0; i < data.ids.length; i += 1) {
      await sql`update projects set sort_order = ${(i + 1) * 10} where id = ${data.ids[i]}`;
    }
    return { ok: true as const };
  });

const categorySchema = z.object({
  passcode,
  slug: slugSchema,
  name: z.string().trim().min(1).max(60),
  blurb: z.string().trim().max(280),
});

export const saveCategory = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(categorySchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    await sql`
      update categories set name = ${data.name}, blurb = ${data.blurb} where slug = ${data.slug}
    `;
    return { ok: true as const };
  });

const newCategorySchema = z.object({
  passcode,
  name: z.string().trim().min(1).max(60),
  blurb: z.string().trim().max(280),
  groupName: z.enum(["Living", "Site", "Structure", "Other"]),
});

export const addCategory = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(newCategorySchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    const base =
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || "trade";
    let slug = base;
    for (let n = 2; n < 20; n += 1) {
      const existing = await sql<{ slug: string }>`select slug from categories where slug = ${slug}`;
      if (!existing[0]) break;
      slug = `${base}-${n}`.slice(0, 60);
    }
    const orderRows = await sql<{ max: number }>`select coalesce(max(sort_order), 0) as max from categories`;
    const sortOrder = Number(orderRows[0]?.max ?? 0) + 10;
    await sql`
      insert into categories (slug, name, blurb, sort_order, group_name)
      values (${slug}, ${data.name}, ${data.blurb}, ${sortOrder}, ${data.groupName})
    `;
    return { slug };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    parseInput(z.object({ passcode, slug: slugSchema }), input),
  )
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    const countRows = await sql<{ n: number }>`
      select count(*) as n from projects where category_slug = ${data.slug}
    `;
    if (Number(countRows[0]?.n ?? 0) > 0) {
      throw new Error("Remove the photos in this trade before deleting it.");
    }
    await sql`delete from categories where slug = ${data.slug}`;
    return { ok: true as const };
  });

const quoteSchema = z.object({
  passcode,
  id: idSchema,
  quote: z.string().trim().min(1, "Add the quote.").max(500),
  clientName: z.string().trim().min(1).max(80),
  detail: z.string().trim().max(80),
  sortOrder: z.number().int().min(0).max(9999),
});

export const saveTestimonial = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(quoteSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    await sql`
      insert into testimonials (id, quote, client_name, detail, sort_order)
      values (${data.id}, ${data.quote}, ${data.clientName}, ${data.detail}, ${data.sortOrder})
      on conflict (id) do update set
        quote = excluded.quote,
        client_name = excluded.client_name,
        detail = excluded.detail,
        sort_order = excluded.sort_order
    `;
    return { ok: true as const };
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(deleteSchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    await sql`delete from testimonials where id = ${data.id}`;
    return { ok: true as const };
  });

const keySchema = z.object({
  passcode,
  next: z.string().trim().min(4, "Use at least 4 characters.").max(80),
});

export const changePasscode = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseInput(keySchema, input))
  .handler(async ({ data }) => {
    const sql = await assertPasscode(data.passcode);
    const next = await hashPasscode(data.next);
    await sql`update settings set passcode_hash = ${next} where id = 1`;
    return { ok: true as const };
  });
