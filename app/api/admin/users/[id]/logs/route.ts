import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  await connectDB();

  const [user, logs] = await Promise.all([
    UserModel.findById(id).lean(),
    LoginLogModel.find({ userId: id }).sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      isLoggedIn: user.isLoggedIn,
      lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
      loginCount: user.loginCount,
    },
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
  });
}
