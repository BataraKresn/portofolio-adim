"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import type { Skill } from "@/lib/types";

interface AboutSkillsByCategoryProps {
  skills: Skill[];
}

const categoryDescriptions: Record<string, string> = {
  Cloud: "Kemampuan deploy, operasi, dan optimasi resource cloud untuk workload production.",
  Containers: "Praktik packaging, orchestration, scaling, dan troubleshooting service berbasis container.",
  DB: "Administrasi database, backup/restore, tuning dasar, dan high availability.",
  Infrastructure: "Manajemen server, layanan jaringan, hardening, dan operasi infrastruktur harian.",
  Monitoring: "Implementasi observability: metrics, logs, alerting, dan analisis insiden.",
  Networking: "Konfigurasi routing, segmentasi jaringan, VPN, serta keamanan perimeter.",
  Virtualization: "Provisioning VM, resource planning, dan optimasi performa platform virtualisasi.",
  Other: "Skill pelengkap untuk mendukung eksekusi proyek end-to-end."
};

const toolsDetails = [
  {
    name: "Linux",
    focus: "OS Administration",
    details: ["Service management", "User & permission", "Shell scripting", "System troubleshooting"]
  },
  {
    name: "VMware",
    focus: "Virtualization",
    details: ["vSphere operation", "VM lifecycle", "Snapshot policy", "Resource optimization"]
  },
  {
    name: "Docker",
    focus: "Container Runtime",
    details: ["Image build", "Compose deployment", "Container networking", "Registry workflow"]
  },
  {
    name: "Kubernetes",
    focus: "Orchestration",
    details: ["Workload deployment", "Service exposure", "Scaling strategy", "Cluster basics"]
  },
  {
    name: "Prometheus",
    focus: "Metrics",
    details: ["Scrape config", "Alert rules", "Query metrics", "Incident visibility"]
  },
  {
    name: "Grafana",
    focus: "Visualization",
    details: ["Dashboarding", "Panel tuning", "Data source integration", "Operational reporting"]
  },
  {
    name: "Mikrotik",
    focus: "Network Device",
    details: ["Routing setup", "Firewall rules", "VPN provisioning", "Traffic control"]
  },
  {
    name: "PostgreSQL",
    focus: "Database",
    details: ["Backup & restore", "Role management", "Performance checks", "Replication awareness"]
  },
  {
    name: "MariaDB",
    focus: "Database",
    details: ["Operational tuning", "Backup strategy", "Query diagnostics", "Service reliability"]
  },
  {
    name: "AWS",
    focus: "Cloud Platform",
    details: ["Compute & storage", "Network setup", "Monitoring integration", "Cost-aware operation"]
  },
  {
    name: "GCP",
    focus: "Cloud Platform",
    details: ["Compute services", "IAM basics", "Observability", "Workload operations"]
  }
] as const;

export function AboutSkillsByCategory({ skills }: AboutSkillsByCategoryProps) {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const grouped = useMemo(
    () =>
      skills.reduce<Record<string, Skill[]>>((acc, skill) => {
        if (!acc[skill.category]) {
          acc[skill.category] = [];
        }
        acc[skill.category].push(skill);
        return acc;
      }, {}),
    [skills]
  );

  if (!Object.keys(grouped).length) {
    return <EmptyState title="Belum ada skill." description="Tambahkan data pada collection skills di Strapi." />;
  }

  const groupedEntries = Object.entries(grouped) as Array<[string, Skill[]]>;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {groupedEntries.map(([category, items]) => {
        const isOpen = openCategory === category;

        return (
          <article key={category} className="card space-y-3">
            <button
              type="button"
              onClick={() => setOpenCategory((prev) => (prev === category ? null : category))}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={isOpen}
            >
              <div className="space-y-1">
                <h3 className="font-semibold">{category}</h3>
                <p className="text-xs text-muted-foreground">{items.length} skill</p>
              </div>
              <span className="text-xs text-muted-foreground">{isOpen ? "Tutup" : "Detail"}</span>
            </button>

            {isOpen ? (
              <div className="space-y-3 border-t border-border pt-3">
                <p className="text-sm text-muted-foreground">
                  {categoryDescriptions[category] || "Detail skill pada kategori ini."}
                </p>
                <ul className="space-y-2">
                  {items.map((skill) => (
                    <li key={skill.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                      <span className="text-sm">{skill.name}</span>
                      {skill.level ? <span className="text-xs text-muted-foreground">Level: {skill.level}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {items.map((skill) => (
                  <span key={skill.id} className="rounded-full border border-border px-2 py-1 text-xs">
                    {skill.name}
                  </span>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function AboutToolsTech() {
  const [openTool, setOpenTool] = useState<string | null>(null);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {toolsDetails.map((tool) => {
        const isOpen = openTool === tool.name;

        return (
          <article key={tool.name} className="card space-y-3">
            <button
              type="button"
              onClick={() => setOpenTool((prev) => (prev === tool.name ? null : tool.name))}
              className="flex w-full items-center justify-between text-left"
              aria-expanded={isOpen}
            >
              <div className="space-y-1">
                <h3 className="font-semibold">{tool.name}</h3>
                <p className="text-xs text-muted-foreground">{tool.focus}</p>
              </div>
              <span className="text-xs text-muted-foreground">{isOpen ? "Tutup" : "Detail"}</span>
            </button>

            {isOpen ? (
              <ul className="space-y-2 border-t border-border pt-3">
                {tool.details.map((detail) => (
                  <li key={detail} className="text-sm text-muted-foreground">
                    • {detail}
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
