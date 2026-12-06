import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { UserModel } from "@/models/User";
import { AdminUsersClient, type AdminUserRow } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Users & Sessions",
};

export default async function AdminUsersPage() {
  await connectDB();
  const users = await UserModel.find()
    .sort({ isLoggedIn: -1, lastLoginAt: -1, createdAt: -1 })
    .limit(50)
    .lean();

  const initialUsers: AdminUserRow[] = users.map((u) => ({
    id: u._id.toString(),
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    status: u.status,
    currency: u.currency,
    isLoggedIn: u.isLoggedIn,
    lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
    lastLogoutAt: u.lastLogoutAt ? new Date(u.lastLogoutAt).toISOString() : null,
    loginCount: u.loginCount,
    lastLoginIp: u.lastLoginIp,
    lastUserAgent: u.lastUserAgent,
  }));

  return <AdminUsersClient initialUsers={initialUsers} />;
}
