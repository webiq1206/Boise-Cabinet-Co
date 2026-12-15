"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProjectTimeline } from "@/components/portal/ProjectTimeline";
import {
  PROJECT_STAGE_ORDER,
  STAGE_DEFINITIONS,
  type ProjectStage,
} from "@/shared/projectStages";

interface AdminInvoice {
  id: string;
  description: string | null;
  amount: string;
  status: string;
  dueDate: string | null;
  paidAt: string | null;
}

interface AdminMessage {
  id: string;
  body: string;
  senderRole: string;
  createdAt: string;
}

interface AdminProjectPortalPanelProps {
  projectId: string;
  currentStage: string | null;
  customerUserId: string | null;
  customerEmail: string;
  invoices: AdminInvoice[];
  messages: AdminMessage[];
  onAction: (body: Record<string, unknown>) => void;
  onPatch: (body: Record<string, unknown>) => void;
  isPending?: boolean;
}

export function AdminProjectPortalPanel({
  projectId,
  currentStage,
  customerEmail,
  onPatch,
  isPending,
}: AdminProjectPortalPanelProps) {
  const stage = (currentStage as ProjectStage) ?? "consultation";
  const [p5, setP5] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  async function pair() {
    setCode("");
    setNotice("Connecting…");
    try {
      const res = await fetch("/api/p5-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: projectId,
          p5: p5.trim().toUpperCase(),
        }),
      });
      if (!res.ok) throw Error();
      const { code } = await res.json();
      setCode(code);
      setNotice(
        "Paste this private code in the matching P5 project. It expires after one year. Never send it to a client.",
      );
    } catch {
      setNotice("Check the P5 number and your staff sign-in. Try again.");
    }
  }
  return (
    <div className="space-y-6 mt-4">
      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Customer timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProjectTimeline currentStage={stage} />
          <div className="flex flex-wrap items-end gap-3 pt-2 border-t">
            <div className="space-y-2 flex-1 min-w-[200px]">
              <Label>Current stage</Label>
              <Select
                value={stage}
                onValueChange={(v) => onPatch({ currentStage: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROJECT_STAGE_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STAGE_DEFINITIONS[s].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => {
                const idx = PROJECT_STAGE_ORDER.indexOf(stage);
                if (idx < PROJECT_STAGE_ORDER.length - 1) {
                  onPatch({ currentStage: PROJECT_STAGE_ORDER[idx + 1] });
                }
              }}
            >
              Advance stage
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Share with P5</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p>
            Match {customerEmail} to the correct P5 project. Share this
            timeline, delivery dates and selections. Manage invitations, billing
            and conversations in P5.
          </p>
          <Label htmlFor="p5">P5 project number</Label>
          <Input
            id="p5"
            placeholder="P5-2026-0001"
            value={p5}
            onChange={(e) => {
              setP5(e.target.value);
              setCode("");
              setNotice("");
            }}
          />
          <Button
            onClick={pair}
            disabled={!p5.trim() || notice === "Connecting…"}
          >
            Create pairing code
          </Button>
          <p role="status">{notice}</p>
          {code && (
            <>
              <Input
                aria-label="Private pairing code"
                readOnly
                type="password"
                value={code}
                onFocus={(e) => e.target.select()}
              />
              <Button
                onClick={() =>
                  navigator.clipboard.writeText(code).then(
                    () => setNotice("Copied. Paste in P5 Portal access."),
                    () => setNotice("Select the code and copy it manually."),
                  )
                }
              >
                Copy code
              </Button>
            </>
          )}
          <p>
            <a
              className="underline"
              href="https://p5homeco.com/admin/finance/portal"
            >
              Open P5 Portal access
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
