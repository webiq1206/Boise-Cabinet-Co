import { createHmac, timingSafeEqual } from "node:crypto";
import { getCurrentUser, getUserFromDb } from "@/lib/auth";
import { getProjectById } from "@/server/services/projectService";
import { resolveProjectDesign } from "@/lib/catalog/resolveProjectSelections";
import { projectSelectionsToDisplayRows } from "@/lib/catalog/selectionDisplay";
import { STAGE_DEFINITIONS, type ProjectStage } from "@/shared/projectStages";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};
const unavailable = () =>
  Response.json({ error: "Connection unavailable." }, { status: 404, headers });
function signature(secret: string, value: string) {
  return createHmac("sha256", secret)
    .update("p5-client-selections-v1:" + value)
    .digest("base64url");
}
// A cabinet administrator pairs one project with one P5 number.
// No customer account, address, pricing, notes or staff data goes to P5.
export async function POST(request: Request) {
  try {
    const key = process.env.SESSION_SECRET;
    if (
      !key ||
      key.length < 32 ||
      !request.headers.get("content-type")?.startsWith("application/json")
    )
      return unavailable();
    const { project, p5 } = await request.json();
    if (typeof p5 !== "string" || !/^P5-[0-9]{4}-[0-9]{4,10}$/.test(p5))
      return unavailable();
    const auth = request.headers.get("authorization");
    if (!auth) {
      if (
        !request.headers.get("origin") ||
        new URL(request.headers.get("origin")!).host !==
          (request.headers.get("host") ?? new URL(request.url).host)
      )
        return unavailable();
      const actor = await getCurrentUser();
      if (actor?.role !== "admin" || typeof project !== "string")
        return unavailable();
      const job = await getProjectById(project);
      if (!job?.email) return unavailable();
      const payload = Buffer.from(
        JSON.stringify([job.id, p5, actor.id, Date.now() + 365 * 86400000]),
      ).toString("base64url");
      const code =
        payload +
        "." +
        signature(key, payload + ":" + job.email.trim().toLowerCase());
      return Response.json({ code }, { headers });
    }
    if (!/^Bearer [\w-]{1,600}\.[\w-]{43}$/.test(auth)) return unavailable();
    const [body, mac] = auth.slice(7).split(".");
    const [id, target, admin, exp] = JSON.parse(
      Buffer.from(body, "base64url").toString(),
    );
    if (
      target !== p5 ||
      !Number.isFinite(exp) ||
      Date.now() > exp ||
      typeof id !== "string" ||
      typeof admin !== "string"
    )
      return unavailable();
    const job = await getProjectById(id);
    if (
      !job?.email ||
      !timingSafeEqual(
        Buffer.from(mac),
        Buffer.from(
          signature(key, body + ":" + job.email.trim().toLowerCase()),
        ),
      )
    )
      return unavailable();
    if ((await getUserFromDb(admin))?.role !== "admin") return unavailable();
    const design = await resolveProjectDesign(id);
    if (design?.source === "demo") return unavailable();
    const rows = design
      ? projectSelectionsToDisplayRows(design.selections).map(
          ({ category, value, status }) => ({ category, value, status }),
        )
      : [];
    return Response.json(
      {
        p5,
        rows,
        stage:
          STAGE_DEFINITIONS[job.currentStage as ProjectStage]?.label ?? null,
        delivery: job.estimatedDeliveryDate?.toISOString().slice(0, 10) ?? null,
        install: job.estimatedInstallDate?.toISOString().slice(0, 10) ?? null,
      },
      { headers },
    );
  } catch {
    return unavailable();
  }
}
