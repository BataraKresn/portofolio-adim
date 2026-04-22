import type { Metadata } from "next";
import { CertificationsClient } from "@/components/certifications-client";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { getCertifications } from "@/lib/strapi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Daftar sertifikasi dan training profesional."
};

export default async function CertificationsPage() {
  const certifications = await getCertifications();

  return (
    <section className="space-y-6">
      <SectionHeader title="Certifications & Training" />

      {certifications.length ? (
        <CertificationsClient certifications={certifications} />
      ) : (
        <EmptyState title="Belum ada sertifikasi/training." />
      )}
    </section>
  );
}
