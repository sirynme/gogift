import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { LoginLogModel } from "@/models/LoginLog";
import { AdminLogsClient, type AdminLogRow } from "@/components/admin/AdminLogsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Logs",
};

export default async function AdminLogsPage() {
  await connectDB();
  const logs = await LoginLogModel.find().sort({ createdAt: -1 }).limit(50).lean();

  const initialLogs: AdminLogRow[] = logs.map((log) => ({
    id: log._id.toString(),
    email: log.email,
    role: log.role,
    action: log.action,
    ipAddress: log.ipAddress,
    userAgent: log.userAgent,
    createdAt: new Date(log.createdAt).toISOString(),
  }));

  return <AdminLogsClient initialLogs={initialLogs} />;
}
