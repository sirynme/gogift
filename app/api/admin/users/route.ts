import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { escapeRegex } from "@/lib/validators";
import { UserModel } from "@/models/User";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const isLoggedInParam = searchParams.get("isLoggedIn");
  const roleParam = searchParams.get("role");
  const statusParam = searchParams.get("status");
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "25", 10) || 25));

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: safeRegex }, { email: safeRegex }, { lastLoginIp: safeRegex }];
  }
  if (isLoggedInParam === "true") filter.isLoggedIn = true;
  if (isLoggedInParam === "false") filter.isLoggedIn = false;
  if (roleParam === "user" || roleParam === "admin") filter.role = roleParam;
  if (statusParam === "active" || statusParam === "suspended") filter.status = statusParam;

  const [users, total] = await Promise.all([
    UserModel.find(filter)
      .sort({ isLoggedIn: -1, lastLoginAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    UserModel.countDocuments(filter),
  ]);

  return NextResponse.json({
    users: users.map((u) => ({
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
      createdAt: new Date(u.createdAt).toISOString(),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
