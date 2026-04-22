import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getExperiences, richTextToParagraphs } from "@/lib/strapi";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Experience",
  description: "Timeline pengalaman kerja Adimas Prayoga Pangestu."
};

export default async function ExperiencePage() {
  const experiences = await getExperiences();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Experience Timeline"
        subtitle="Perjalanan karier di bidang hardware, networking, system administration, dan DevOps."
      />

      {experiences.length ? (
        <ol className="relative space-y-6 border-s border-border ps-6">
          {experiences.map((exp) => {
            const paragraphs = richTextToParagraphs(exp.description);

            return (
              <li key={exp.id} className="relative">
                <span className="absolute -start-[30px] top-1.5 h-3 w-3 rounded-full bg-primary" />
                <article className="card space-y-2">
                  <h3 className="text-lg font-semibold">{exp.role}</h3>
                  <p className="text-sm text-muted-foreground">{exp.company}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                    {exp.location ? ` • ${exp.location}` : ""}
                  </p>

                  {paragraphs.length ? (
                    <div className="space-y-2 pt-1 text-sm text-muted-foreground">
                      {paragraphs.map((line, idx) => (
                        <p key={idx}>{line}</p>
                      ))}
                    </div>
                  ) : null}

                  {exp.responsibilities?.length ? (
                    <ul className="list-disc space-y-1 ps-5 text-sm text-muted-foreground">
                      {exp.responsibilities.map((point, idx) => (
                        <li key={`${exp.id}-${idx}`}>{point}</li>
                      ))}
                    </ul>
                  ) : null}

                  {exp.techStack?.length ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {exp.techStack.map((tag) => (
                        <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <EmptyState title="Belum ada pengalaman kerja." description="Tambahkan collection experiences di Strapi." />
      )}
    </div>
  );
}
