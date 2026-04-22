import {
  Certification,
  Experience,
  MediaFile,
  Profile,
  Project,
  Skill,
  Testimonial
} from "@/lib/types";

const cmsPublicUrl = process.env.NEXT_PUBLIC_CMS_URL || "http://localhost:1337";
const cmsInternalUrl = process.env.CMS_INTERNAL_URL || cmsPublicUrl;
const token = process.env.CMS_TOKEN;

type StrapiEntity<T> = { id: number; attributes?: T } & T;

type StrapiResponse<T> = {
  data: StrapiEntity<T> | StrapiEntity<T>[] | null;
};

function asCollection<T extends Record<string, unknown>>(
  data: StrapiEntity<T> | StrapiEntity<T>[] | null
): StrapiEntity<T>[] {
  if (!data) return [];
  return Array.isArray(data) ? data : [data];
}

function pickAttr<T extends Record<string, unknown>>(entity: StrapiEntity<T> | null): T & { id: number } {
  if (!entity) {
    throw new Error("Entity tidak ditemukan di CMS");
  }

  if (entity.attributes) {
    return { id: entity.id, ...(entity.attributes as T) };
  }

  return entity as T & { id: number };
}

function pickMany<T extends Record<string, unknown>>(entities: StrapiEntity<T>[] | null | undefined) {
  if (!entities?.length) return [];
  return entities.map((item) => pickAttr(item));
}

function normalizeMedia(value: unknown): MediaFile | undefined {
  const media = (value as { data?: StrapiEntity<Record<string, unknown>> | null })?.data;
  if (!media) return undefined;
  const attrs = pickAttr(media);
  return {
    url: attrs.url as string,
    alternativeText: attrs.alternativeText as string | undefined,
    name: attrs.name as string | undefined
  };
}

function normalizeMediaArray(value: unknown): MediaFile[] {
  const media = (value as { data?: StrapiEntity<Record<string, unknown>>[] })?.data;
  if (!media?.length) return [];

  return media.map((item) => {
    const attrs = pickAttr(item);
    return {
      url: attrs.url as string,
      alternativeText: attrs.alternativeText as string | undefined,
      name: attrs.name as string | undefined
    };
  });
}

function absoluteUrl(path?: string) {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return `${cmsPublicUrl}${path}`;
}

async function fetchCMS<T>(path: string, revalidate = 60): Promise<T> {
  const url = `${cmsInternalUrl}${path}`;
  const requestOptions: RequestInit & { next?: { revalidate: number } } =
    revalidate === 0
      ? { cache: "no-store" }
      : { next: { revalidate } };
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

  let res = await fetch(url, {
    headers,
    ...requestOptions
  });

  if (token && res.status === 401) {
    res = await fetch(url, {
      ...requestOptions
    });
  }

  if (!res.ok) {
    throw new Error(`Gagal mengambil data CMS (${res.status} ${res.statusText}) untuk ${path}`);
  }

  return (await res.json()) as T;
}

export async function getProfile(): Promise<Profile | null> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/profile?populate[photo][fields][0]=url&populate[photo][fields][1]=alternativeText&populate[cvFile][fields][0]=url"
    );

    if (!json.data) return null;

    const item = pickAttr(json.data as StrapiEntity<Record<string, unknown>>);
    const photo = normalizeMedia(item.photo);
    const cvFile = normalizeMedia(item.cvFile);

    return {
      id: item.id,
      fullName: String(item.fullName ?? "Adimas Prayoga Pangestu"),
      headline: String(item.headline ?? "System Administrator | DevOps Engineer Enthusiast"),
      summary: String(item.summary ?? ""),
      location: String(item.location ?? ""),
      email: String(item.email ?? ""),
      phone: item.phone ? String(item.phone) : undefined,
      github: item.github ? String(item.github) : undefined,
      linkedin: item.linkedin ? String(item.linkedin) : undefined,
      photo: photo ? { ...photo, url: absoluteUrl(photo.url) ?? photo.url } : undefined,
      cvFile: cvFile ? { ...cvFile, url: absoluteUrl(cvFile.url) ?? cvFile.url } : undefined
    };
  } catch {
    return null;
  }
}

export async function getSkills(): Promise<Skill[]> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/skills?pagination[pageSize]=200&sort=category:asc,name:asc"
    );

    return pickMany(asCollection(json.data)).map((item) => ({
      id: item.id,
      name: String(item.name),
      category: (item.category as Skill["category"]) ?? "Other",
      level: item.level ? String(item.level) : undefined,
      icon: item.icon ? String(item.icon) : undefined
    }));
  } catch {
    return [];
  }
}

export async function getExperiences(): Promise<Experience[]> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/experiences?pagination[pageSize]=100&sort=startDate:desc"
    );

    return pickMany(asCollection(json.data)).map((item) => ({
      id: item.id,
      company: String(item.company),
      role: String(item.role),
      startDate: String(item.startDate),
      endDate: item.endDate ? String(item.endDate) : null,
      location: item.location ? String(item.location) : undefined,
      description: item.description,
      responsibilities: Array.isArray(item.responsibilities)
        ? item.responsibilities.map((entry) => String(entry))
        : [],
      techStack: Array.isArray(item.techStack) ? item.techStack.map((entry) => String(entry)) : []
    }));
  } catch {
    return [];
  }
}

export async function getProjects(): Promise<Project[]> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/projects?pagination[pageSize]=200&sort=startDate:desc&populate[gallery][fields][0]=url&populate[gallery][fields][1]=alternativeText"
    );

    return pickMany(asCollection(json.data)).map((item) => {
      const gallery = normalizeMediaArray(item.gallery).map((img) => ({
        ...img,
        url: absoluteUrl(img.url) ?? img.url
      }));

      return {
        id: item.id,
        title: String(item.title),
        slug: String(item.slug),
        shortDesc: String(item.shortDesc ?? ""),
        longDesc: item.longDesc,
        role: item.role ? String(item.role) : undefined,
        startDate: item.startDate ? String(item.startDate) : undefined,
        endDate: item.endDate ? String(item.endDate) : undefined,
        techStack: Array.isArray(item.techStack) ? item.techStack.map((entry) => String(entry)) : [],
        github: item.links && typeof item.links === "object" ? String((item.links as Record<string, unknown>).github ?? "") : undefined,
        demo: item.links && typeof item.links === "object" ? String((item.links as Record<string, unknown>).demo ?? "") : undefined,
        gallery,
        featured: Boolean(item.featured)
      };
    });
  } catch {
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      `/api/projects?filters[slug][$eq]=${encodeURIComponent(
        slug
      )}&populate[gallery][fields][0]=url&populate[gallery][fields][1]=alternativeText`
    );

    const list = pickMany(asCollection(json.data));
    if (!list.length) return null;

    const item = list[0];
    const gallery = normalizeMediaArray(item.gallery).map((img) => ({
      ...img,
      url: absoluteUrl(img.url) ?? img.url
    }));

    return {
      id: item.id,
      title: String(item.title),
      slug: String(item.slug),
      shortDesc: String(item.shortDesc ?? ""),
      longDesc: item.longDesc,
      role: item.role ? String(item.role) : undefined,
      startDate: item.startDate ? String(item.startDate) : undefined,
      endDate: item.endDate ? String(item.endDate) : undefined,
      techStack: Array.isArray(item.techStack) ? item.techStack.map((entry) => String(entry)) : [],
      github: item.links && typeof item.links === "object" ? String((item.links as Record<string, unknown>).github ?? "") : undefined,
      demo: item.links && typeof item.links === "object" ? String((item.links as Record<string, unknown>).demo ?? "") : undefined,
      gallery,
      featured: Boolean(item.featured)
    };
  } catch {
    return null;
  }
}

export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getProjects();
  return all.filter((project) => project.featured).slice(0, 6);
}

export async function getCertifications(): Promise<Certification[]> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/certifications?pagination[pageSize]=200&sort=date:desc"
    );

    return pickMany(asCollection(json.data)).map((item) => {
      const imagePath = item.imageUrl
        ? String(item.imageUrl)
        : item.credentialUrl && /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(String(item.credentialUrl))
        ? String(item.credentialUrl)
        : undefined;

      return {
      id: item.id,
      title: String(item.title),
      issuer: String(item.issuer),
      date: String(item.date),
      imageUrl: imagePath,
      credentialUrl: item.credentialUrl ? String(item.credentialUrl) : undefined,
      type: (item.type as "cert" | "training") ?? "training"
      };
    });
  } catch {
    return [];
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const json = await fetchCMS<StrapiResponse<Record<string, unknown>>>(
      "/api/testimonials?pagination[pageSize]=20&sort=id:desc"
    );

    return pickMany(asCollection(json.data)).map((item) => ({
      id: item.id,
      name: String(item.name ?? "Anonymous"),
      role: item.role ? String(item.role) : undefined,
      company: item.company ? String(item.company) : undefined,
      quote: String(item.quote ?? "")
    }));
  } catch {
    return [];
  }
}

export function richTextToParagraphs(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(/\n\n+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (Array.isArray(value)) {
    const blocks = value
      .flatMap((node) => {
        if (!node || typeof node !== "object") return [];
        const children = (node as { children?: Array<{ text?: string }> }).children;
        if (!Array.isArray(children)) return [];
        return children.map((child) => child?.text?.trim()).filter(Boolean) as string[];
      })
      .filter(Boolean);

    return blocks;
  }

  return [];
}
