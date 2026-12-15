import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCustomerProject } from "@/server/services/portalService";
import { db } from "@/lib/db";
import { projectMessages } from "@/shared/schema";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  projectId: z.string(),
  body: z.string().min(1).max(5000),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = schema.parse(await request.json());

    if (!db || user.role !== "customer" || !await getCustomerProject(data.projectId, user.id)) {
      return NextResponse.json({error:"Project unavailable"}, {status:404});
    }

    const [message] = await db
      .insert(projectMessages)
      .values({
        projectId: data.projectId,
        senderUserId: user.id,
        senderRole: user.role === "customer" ? "customer" : "admin",
        body: data.body,
      })
      .returning();

    return NextResponse.json(message);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
