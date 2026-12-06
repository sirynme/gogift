import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoginFormClient } from "@/components/auth/LoginFormClient";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your GoGift.cash customer account or admin dashboard.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginFormClient />
    </Suspense>
  );
}
