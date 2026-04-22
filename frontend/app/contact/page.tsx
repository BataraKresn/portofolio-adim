import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { SectionHeader } from "@/components/section-header";
import { getProfile } from "@/lib/strapi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Hubungi Adimas Prayoga Pangestu via email, phone, atau form kontak."
};

export default async function ContactPage() {
  const profile = await getProfile();

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <section className="card space-y-3">
        <SectionHeader title="Contact" subtitle="Mari ngobrol soal infra, cloud, automation, dan reliability engineering." />
        <p className="text-sm text-muted-foreground">Email: {profile?.email || "adimaspangestu02@gmail.com"}</p>
        {profile?.phone ? <p className="text-sm text-muted-foreground">Phone: {profile.phone}</p> : null}
        <p className="text-sm text-muted-foreground">Lokasi: {profile?.location || "Cilegon - Banten, Indonesia"}</p>

        <div className="flex gap-3 pt-2">
          {profile?.github ? (
            <Link
              href={profile.github.startsWith("http") ? profile.github : `https://github.com/${profile.github}`}
              target="_blank"
              className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              GitHub
            </Link>
          ) : null}
          {profile?.linkedin ? (
            <Link
              href={profile.linkedin.startsWith("http") ? profile.linkedin : `https://www.linkedin.com/in/${encodeURIComponent(profile.linkedin)}`}
              target="_blank"
              className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              LinkedIn
            </Link>
          ) : null}
        </div>
      </section>

      <section>
        <ContactForm />
      </section>
    </div>
  );
}
