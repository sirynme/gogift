import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { escapeRegex } from "@/lib/validators";
import { LoginLogModel } from "@/models/LoginLog";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const actionParam = searchParams.get("action") ?? "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "40", 10) || 40));

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ email: safeRegex }, { ipAddress: safeRegex }];
  }
  if (actionParam === "login" || actionParam === "logout" || actionParam === "failed_login") {
    filter.action = actionParam;
  }

  const [logs, total] = await Promise.all([
    LoginLogModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    LoginLogModel.countDocuments(filter),
  ]);

  return NextResponse.json({
    logs: logs.map((log) => ({
      id: log._id.toString(),
      userId: log.userId ? log.userId.toString() : null,
      email: log.email,
      role: log.role,
      action: log.action,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: new Date(log.createdAt).toISOString(),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
