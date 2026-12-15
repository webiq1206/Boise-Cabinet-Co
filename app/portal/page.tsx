"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { PortalShell } from "@/components/portal/PortalShell";
import { AttentionQueue } from "@/components/portal/AttentionQueue";
import { ProjectTimeline } from "@/components/portal/ProjectTimeline";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { PortalEmptyState } from "@/components/portal/PortalEmptyState";
import { formatProjectStatus } from "@/lib/formatStatus";
import {
  MessageSquare,
  FileText,
  Palette,
  ArrowRight,
  MapPin,
  FolderKanban,
} from "lucide-react";

interface DashboardData {
  projects: Array<{
    id: string;
    title: string;
    address: string;
    city: string;
    state: string;
    currentStage: string;
    status: string;
    estimatedCompletion: string;
    projectManager: string;
    estimate: {
      projectLabel: string;
      sizeLabel: string;
      scope: string;
      rangeLabel: string;
    } | null;
  }>;
  activeProject: DashboardData["projects"][0] | null;
  attentionItems: Array<{
    id: string;
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
    href: string;
    actionLabel: string;
  }>;
}

export default function PortalHomePage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/portal/dashboard"],
    queryFn: () => fetch("/api/portal/dashboard").then((r) => r.json()),
  });

  const project = data?.activeProject;
  const attentionItems = data?.attentionItems ?? [];

  const quickActions = project
    ? [
        { label: "Message", href: `/portal/projects/${project.id}/messages`, icon: MessageSquare, description: "Chat with your project team" },

        { label: "Cabinet invoices", href: `/portal/projects/${project.id}/payments`, icon: FileText, description: "Review payments & invoices" },
        { label: "Design", href: `/portal/projects/${project.id}/design`, icon: Palette, description: "Review cabinet selections" },
      ]
    : [];

  return (
    <PortalShell variant="customer" title="Dashboard">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-serif">Your cabinet projects</h1>
          <a className="inline-flex items-center min-h-12 underline underline-offset-4" href="https://p5homeco.com/portal">View your P5 contract, invoices and balance ↗</a>
        </div>
        {data && data.projects?.length>1 && <nav aria-label="All cabinet projects" className="grid gap-2">
          {data.projects.map(item=><Link className="border p-4" key={item.id} href={`/portal/projects/${item.id}`}>{item.title} · {item.city}</Link>)}
        </nav>}

        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <AttentionQueue items={attentionItems} />
        )}

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : project ? (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">{project.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {project.address}, {project.city}, {project.state}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{formatProjectStatus(project.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Project manager</p>
                  <p className="font-medium">{project.projectManager}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Est. completion</p>
                  <p className="font-medium">{project.estimatedCompletion}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Project ID</p>
                  <p className="font-medium font-mono text-sm">{project.id}</p>
                </div>
              </div>
              <Button variant="brand" asChild className="w-full sm:w-auto">
                <Link href={`/portal/projects/${project.id}`}>
                  View project hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <PortalEmptyState
            icon={FolderKanban}
            title="No active project yet"
            description="Once your project is set up, you'll see your timeline, selections and messages here. Contact us if you expected to see a project."
            actionLabel="Contact our team"
            actionHref="/contact"
          />
        )}

        {project?.estimate && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your planning estimate</CardTitle>
              <CardDescription>
                From your design calculator - a planning range, not a final quote
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-2xl font-light tracking-tight">{project.estimate.rangeLabel}</p>
                <Badge variant="outline">Estimate</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                {project.estimate.projectLabel && (
                  <div>
                    <p className="text-muted-foreground">Project</p>
                    <p className="font-medium">{project.estimate.projectLabel}</p>
                  </div>
                )}
                {project.estimate.sizeLabel && (
                  <div>
                    <p className="text-muted-foreground">Size</p>
                    <p className="font-medium">{project.estimate.sizeLabel}</p>
                  </div>
                )}
                {project.estimate.scope && (
                  <div className="sm:col-span-2">
                    <p className="text-muted-foreground">Selections</p>
                    <p className="font-medium">{project.estimate.scope}</p>
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Final pricing is confirmed at your design visit and may change with scope.
              </p>
            </CardContent>
          </Card>
        )}

        {project && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Project timeline</CardTitle>
              <CardDescription>Track progress from design through installation</CardDescription>
            </CardHeader>
            <CardContent>
              <ProjectTimeline currentStage={project.currentStage as never} compact />
            </CardContent>
          </Card>
        )}

        {project ? (
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-3">
              Quick actions
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="group flex flex-col gap-2 rounded-lg border bg-card p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm group-hover:text-primary transition-colors">{action.label}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{action.description}</p>
                  </div>
                </Link>
              );
            })}
            </div>
          </div>
        ) : null}
      </div>
    </PortalShell>
  );
}
