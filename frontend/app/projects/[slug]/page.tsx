import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { getProjectBySlug, richTextToParagraphs } from "@/lib/strapi";
import { formatDate } from "@/lib/utils";

interface ProjectDetailProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: ProjectDetailProps): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug);

  if (!project) {
    return {
      title: "Project Not Found"
    };
  }

  return {
    title: project.title,
    description: project.shortDesc,
    openGraph: {
      title: project.title,
      description: project.shortDesc,
      type: "article"
    }
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const project = await getProjectBySlug(params.slug);

  if (!project) {
    notFound();
  }

  const paragraphs = richTextToParagraphs(project.longDesc);

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <Link href="/projects" className="text-sm text-primary hover:underline">
          ← Kembali ke Projects
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
        <p className="text-muted-foreground">{project.shortDesc}</p>
        <p className="text-sm text-muted-foreground">
          {project.role ? `${project.role} • ` : ""}
          {formatDate(project.startDate)} - {formatDate(project.endDate)}
        </p>
      </header>

      {project.techStack?.length ? (
        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tag) => (
            <span key={tag} className="rounded-full border border-border px-2 py-1 text-xs">
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Deskripsi</h2>
        {paragraphs.length ? (
          <div className="space-y-2 text-sm leading-7 text-muted-foreground">
            {paragraphs.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada deskripsi detail." />
        )}
      </section>

      {project.gallery?.length ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Gallery</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {project.gallery.map((image, idx) => (
              <div key={`${image.url}-${idx}`} className="relative h-56 overflow-hidden rounded-xl border border-border">
                <Image
                  src={image.url}
                  alt={image.alternativeText || project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="flex flex-wrap gap-3">
        {project.github ? (
          <Link href={project.github} target="_blank" className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted">
            GitHub
          </Link>
        ) : null}
        {project.demo ? (
          <Link href={project.demo} target="_blank" className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">
            Demo
          </Link>
        ) : null}
      </footer>
    </article>
  );
}
