import type { Metadata } from "next";
import { AboutSkillsByCategory, AboutToolsTech } from "@/components/about-interactive";
import { SectionHeader } from "@/components/section-header";
import { getProfile, getSkills } from "@/lib/strapi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "Ringkasan profesional, skills, dan tools Adimas Prayoga Pangestu."
};

export default async function AboutPage() {
  const [profile, skills] = await Promise.all([getProfile(), getSkills()]);

  return (
    <div className="space-y-8">
      <section className="card space-y-4">
        <SectionHeader title="About Me" />
        <p className="text-sm leading-7 text-muted-foreground md:text-base">
          {profile?.summary ||
            "System Administrator dengan pengalaman 5+ tahun di infrastruktur Linux, virtualisasi, cloud, dan monitoring. Fokus pada efisiensi operasional, reliability, automation, dan security hardening."}
        </p>
      </section>

      <section className="space-y-4">
        <SectionHeader title="Skills by Category" />
        <AboutSkillsByCategory skills={skills} />
      </section>

      <section className="space-y-4">
        <SectionHeader title="Tools & Tech" />
        <AboutToolsTech />
      </section>
    </div>
  );
}
