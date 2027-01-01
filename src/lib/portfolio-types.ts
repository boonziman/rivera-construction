export type Settings = {
  companyName: string;
  tagline: string;
  phone: string;
  email: string;
  serviceArea: string;
  licenseNumber: string;
  licenseNote: string;
  yearsLabel: string;
  about: string;
  addressLine: string;
  hours: string;
  heroImage: string;
  heroVideo: string;
};

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  sortOrder: number;
  groupName: string;
};

export type Project = {
  id: string;
  categorySlug: string;
  title: string;
  caption: string;
  location: string;
  image: string;
  videoUrl: string;
  featured: boolean;
  sortOrder: number;
};

export type Testimonial = {
  id: string;
  quote: string;
  clientName: string;
  detail: string;
  sortOrder: number;
};

export type Portfolio = {
  settings: Settings;
  categories: Category[];
  projects: Project[];
  testimonials: Testimonial[];
};

const GROUP_ORDER = ["Living", "Site", "Structure", "Other"];

export function groupCategories(categories: Category[]) {
  const buckets = new Map<string, Category[]>();
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const category of sorted) {
    const list = buckets.get(category.groupName) ?? [];
    list.push(category);
    buckets.set(category.groupName, list);
  }
  return [...buckets.keys()]
    .sort((a, b) => {
      const ia = GROUP_ORDER.indexOf(a);
      const ib = GROUP_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map((name) => ({ name, categories: buckets.get(name) ?? [] }));
}

export function projectsIn(projects: Project[], slug: string) {
  return projects
    .filter((project) => project.categorySlug === slug)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

export function coverFor(projects: Project[], slug: string, fallback: string) {
  return projectsIn(projects, slug)[0]?.image || fallback;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function smsHref(phone: string) {
  return `sms:${phone.replace(/[^\d+]/g, "")}`;
}

export function needsRealContact(settings: Settings) {
  return (
    settings.phone.includes("555") ||
    settings.email.endsWith(".example") ||
    settings.licenseNumber.includes("000000")
  );
}
