import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getCertifications, getFeaturedProjects, getProfile, getTestimonials } from "@/lib/strapi";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, projects, certs, testimonials] = await Promise.all([
    getProfile(),
    getFeaturedProjects(),
    getCertifications(),
    getTestimonials().catch(() => [])
  ]);

  return (
    <div className="space-y-12 md:space-y-16">
      <section className="grid gap-6 rounded-2xl border border-border/70 bg-gradient-to-br from-primary/10 to-accent/5 p-6 md:grid-cols-[1.8fr_1fr] md:p-10">
        <div className="space-y-4">
          <p className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
            System Administrator / DevOps Engineer Enthusiast
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">{profile?.fullName ?? "Adimas Prayoga Pangestu"}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            {profile?.headline ??
              "Membangun infrastruktur Linux, virtualisasi, container platform, dan observability yang stabil, aman, dan efisien."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={profile?.cvFile?.url ?? "#"}
              target={profile?.cvFile?.url ? "_blank" : undefined}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Download CV
            </Link>
            <Link href="/contact" className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
              Contact
            </Link>
          </div>
        </div>

        <div className="card space-y-3">
          <p className="text-sm font-medium">Quick Highlights</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>✅ 5+ years system administration experience</li>
            <li>✅ Linux, VMware, Cloud architecture</li>
            <li>✅ Kubernetes, Docker, Swarm orchestration</li>
            <li>✅ Monitoring stack: Grafana & Prometheus</li>
          </ul>
        </div>
      </section>

      <section>
        <SectionHeader title="Featured Projects" />
        {projects.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id} className="card space-y-3">
                <h3 className="text-lg font-semibold">{project.title}</h3>
                <p className="text-sm text-muted-foreground">{project.shortDesc}</p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack?.slice(0, 4).map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
                <Link className="text-sm font-medium text-primary hover:underline" href={`/projects/${project.slug}`}>
                  Lihat detail
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada featured project." description="Tambah data projects di Strapi lalu tandai featured." />
        )}
      </section>

      <section>
        <SectionHeader title="Latest Certificates / Training" />
        {certs.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {certs.slice(0, 6).map((cert) => (
              <article key={cert.id} className="card flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{cert.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {cert.issuer} • {new Date(cert.date).toLocaleDateString("id-ID")}
                  </p>
                </div>
                <span className="rounded-full bg-muted px-2 py-1 text-xs uppercase">{cert.type}</span>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada data sertifikasi." />
        )}
      </section>

      <section>
        <SectionHeader title="Professional Highlights" subtitle="Opsional — tampil bila data highlight tersedia di CMS." />
        {testimonials.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {testimonials.map((item) => (
              <article key={item.id} className="card">
                <p className="text-sm leading-relaxed">“{item.quote}”</p>
                <p className="mt-3 text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[item.role, item.company].filter(Boolean).join(" • ")}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada highlight." description="Section ini akan otomatis terisi jika collection highlight/testimonials diaktifkan." />
        )}
      </section>
    </div>
  );
}
