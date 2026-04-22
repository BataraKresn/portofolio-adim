"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Project } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";

interface ProjectsClientProps {
  projects: Project[];
}

export function ProjectsClient({ projects }: ProjectsClientProps) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("all");

  const tags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((project) => project.techStack?.forEach((tag) => set.add(tag)));
    return ["all", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const byTag = activeTag === "all" || project.techStack?.includes(activeTag);
      const bySearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.shortDesc.toLowerCase().includes(q) ||
        project.techStack?.some((tag) => tag.toLowerCase().includes(q));

      return byTag && bySearch;
    });
  }, [projects, activeTag, query]);

  return (
    <section className="space-y-5">
      <div className="card space-y-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari project atau teknologi..."
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-primary/20 focus:ring"
        />

        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`rounded-full border px-3 py-1 text-xs ${
                tag === activeTag ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((project) => (
            <article key={project.id} className="card flex h-full flex-col gap-3">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold">{project.title}</h3>
                <p className="text-sm text-muted-foreground">{project.shortDesc}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.techStack?.map((tag) => (
                  <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-2">
                <Link href={`/projects/${project.slug}`} className="text-sm font-medium text-primary hover:underline">
                  Lihat detail
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Project tidak ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih filter tag lainnya."
        />
      )}
    </section>
  );
}
