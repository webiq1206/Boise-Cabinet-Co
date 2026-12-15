"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { ProjectSubNav } from "@/components/portal/ProjectSubNav";

export default function ProjectDocumentsPage() {
  const {id} = useParams<{id:string}>();
  return (
    <PortalShell variant="customer" title="Documents">
      <div className="max-w-3xl mx-auto space-y-6">
        <ProjectSubNav />
        <h1 className="text-3xl font-serif">Project documents</h1>
        <p>For a copy of your plans or agreement, message your project team. They can also help you share files.</p>
        <Link className="inline-flex items-center min-h-12 underline" href={`/portal/projects/${encodeURIComponent(id)}/messages`}>Message the team</Link>
        <p><a className="inline-flex items-center min-h-12 underline" href="https://p5homeco.com/portal">Open P5 for contract totals and invoices ↗</a></p>
      </div>
    </PortalShell>
  );
}
