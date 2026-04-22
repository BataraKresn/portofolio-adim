import type { Metadata } from "next";
import { SectionHeader } from "@/components/section-header";
import { ProjectsClient } from "@/components/projects-client";
import { getProjects } from "@/lib/strapi";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Kumpulan project infra, cloud, container, database HA, dan monitoring."
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Projects"
        subtitle="Filter berdasarkan tag seperti Docker, Kubernetes, VMware, HA DB, Monitoring, dan Networking."
      />
      <ProjectsClient projects={projects} />
    </div>
  );
}
