"use client";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AccountForm } from "@/components/portal/AccountForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <AccountForm />
    </Suspense>
  );
}
