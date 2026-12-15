import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import {
  projects,
  projectInvoices,
  projectMessages,
  projectOrders,
  type Project,
} from "@/shared/schema";
import type { ProjectStage } from "@/shared/projectStages";
import {
  PLACEHOLDER_PROJECT_ID,
} from "@/shared/portalPlaceholder";

export interface PortalEstimate {
  projectLabel: string;
  sizeLabel: string;
  scope: string;
  rangeLabel: string;
}

export interface PortalProjectSummary {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  currentStage: ProjectStage;
  status: string;
  estimatedCompletion: string;
  projectManager: string;
  estimate: PortalEstimate | null;
}

export interface PortalAttentionItem {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  href: string;
  actionLabel: string;
}

export interface PortalInvoice {
  id: string;
  number: string;
  description: string;
  amount: number;
  status: "paid" | "due" | "upcoming" | "draft" | "sent" | "overdue";
  dueDate: string;
  paidDate: string | null;
}

export interface PortalMessage {
  id: string;
  body: string;
  senderRole: string;
  createdAt: string;
  isOwn: boolean;
}

/**
 * A project's saved planning range came from the site's own planning engine,
 * retired on 29 November 2026 (owner: nothing uses the old estimators), so
 * the portal no longer shows it. The saved data is left as it is.
 */
function mapEstimate(_project: Project): PortalEstimate | null {
  return null;
}

function mapProject(p: Project): PortalProjectSummary {
  const stage = (p.currentStage as ProjectStage) ?? "consultation";
  return {
    id: p.id,
    title: p.title,
    address: p.address ?? "",
    city: p.city,
    state: "ID",
    currentStage: stage,
    status: formatStatus(stage),
    estimatedCompletion: p.estimatedDeliveryDate
      ? new Date(p.estimatedDeliveryDate).toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : "TBD",
    projectManager: "Your project team",
    estimate: mapEstimate(p),
  };
}

function formatStatus(stage: ProjectStage): string {
  const labels: Record<ProjectStage, string> = {
    consultation: "Consultation",
    design: "Design",
    design_review: "Design Review",
    approved: "Approved",
    fabrication: "On Order",
    quality_check: "Quality Check",
    shipping: "Shipping",
    delivery: "Delivery",
    installation: "Installation",
    punch_list: "Final Walkthrough",
    complete: "Complete",
    warranty: "Warranty",
  };
  return labels[stage] ?? "In Progress";
}

function buildAttentionItems(projectId: string, stage: ProjectStage): PortalAttentionItem[] {
  const items: PortalAttentionItem[] = [];
  if (stage === "design_review") {
    items.push({
      id: "approve-design",
      title: "Approve your cabinet design",
      description: "Review layout, door style, and finish selections before your cabinets are ordered.",
      priority: "high",
      href: `/portal/projects/${projectId}/design`,
      actionLabel: "Review",
    });
  }
  return items;
}

export async function getCustomerProjects(customerUserId?: string | null): Promise<PortalProjectSummary[]> {
  if (!db || !customerUserId) {
    return [];
  }

  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.customerUserId, customerUserId));

  return rows.filter(row=>row.id!==PLACEHOLDER_PROJECT_ID).map(mapProject);
}

export async function getCustomerProject(
  projectId: string,
  customerUserId?: string | null,
): Promise<PortalProjectSummary | null> {
  if (!customerUserId || projectId === PLACEHOLDER_PROJECT_ID || !db) {
    return null;
  }

  const rows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const project = rows[0];
  if (!project) return null;
  if (project.customerUserId !== customerUserId) return null;
  return mapProject(project);
}

export async function getPortalDashboard(customerUserId?: string | null) {
  const projectList = await getCustomerProjects(customerUserId);
  const activeProject = projectList[0] ?? null;
  return {
    projects: projectList,
    activeProject,
    attentionItems: activeProject ? buildAttentionItems(activeProject.id, activeProject.currentStage) : [],
  };
}

export async function getProjectInvoices(projectId: string): Promise<PortalInvoice[]> {
  if (!db || projectId === PLACEHOLDER_PROJECT_ID) return [];

  const rows = await db
    .select()
    .from(projectInvoices)
    .where(eq(projectInvoices.projectId, projectId));

  // Draft invoices stay private until issued.
  // a customer must never be shown a figure nobody billed.
  if (rows.length === 0) return [];

  return rows.filter(inv => ["sent","paid","overdue"].includes(inv.status)).map(inv => ({
    id: inv.id,
    number: `INV-${inv.id.slice(0, 8).toUpperCase()}`,
    description: inv.description ?? "Invoice",
    amount: Number(inv.amount),
    status: mapInvoiceStatus(inv.status),
    dueDate: inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "TBD",
    paidDate: inv.paidAt ? new Date(inv.paidAt).toLocaleDateString() : null,
  }));
}

function mapInvoiceStatus(status: string | null): PortalInvoice["status"] {
  if (status === "paid") return "paid";
  if (status === "sent" || status === "overdue") return "due";
  if (status === "draft") return "upcoming";
  return "upcoming";
}

export async function getProjectMessages(
  projectId: string,
  viewerRole: string,
): Promise<PortalMessage[]> {
  if (!db || projectId === PLACEHOLDER_PROJECT_ID) return [];

  const rows = await db
    .select()
    .from(projectMessages)
    .where(eq(projectMessages.projectId, projectId));

  if (rows.length === 0) return [];

  return rows.map((m) => ({
    id: m.id,
    body: m.body,
    senderRole: m.senderRole,
    createdAt: m.createdAt.toISOString(),
    isOwn: m.senderRole === viewerRole,
  }));
}

export async function getProjectOrders(projectId: string) {
  if (!db || projectId === PLACEHOLDER_PROJECT_ID) return [];

  const rows = await db.select().from(projectOrders).where(eq(projectOrders.projectId, projectId));
  return rows.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    estimatedShipDate: o.estimatedShipDate
      ? new Date(o.estimatedShipDate).toLocaleDateString()
      : null,
    trackingNumber: o.trackingNumber,
  }));
}
