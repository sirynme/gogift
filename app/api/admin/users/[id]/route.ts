import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getClientMeta, requireAdmin } from "@/lib/auth";
import { adminUpdateUserSchema } from "@/lib/validators";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  if (id === guard.user.id && parsed.data.status === "suspended") {
    return NextResponse.json(
      { error: "Cannot suspend your own administrator account" },
      { status: 400 }
    );
  }

  await connectDB();

  const updateFields: Record<string, unknown> = {};
  if (parsed.data.status) {
    updateFields.status = parsed.data.status;
    if (parsed.data.status === "suspended") {
      updateFields.isLoggedIn = false;
      updateFields.lastLogoutAt = new Date();
    }
  }
  if (parsed.data.forceLogout) {
    updateFields.isLoggedIn = false;
    updateFields.lastLogoutAt = new Date();
  }

  const updated = await UserModel.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { returnDocument: "after" }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (parsed.data.forceLogout || parsed.data.status === "suspended") {
    const { ipAddress, userAgent } = getClientMeta(request);
    await LoginLogModel.create({
      userId: updated._id,
      email: updated.email,
      role: updated.role,
      action: "logout",
      ipAddress,
      userAgent: `Admin action by ${guard.user.email} (${userAgent})`,
    });
  }

  return NextResponse.json({
    user: {
      id: updated._id.toString(),
      fullName: updated.fullName,
      email: updated.email,
      role: updated.role,
      status: updated.status,
      currency: updated.currency,
      isLoggedIn: updated.isLoggedIn,
      lastLoginAt: updated.lastLoginAt ? new Date(updated.lastLoginAt).toISOString() : null,
      lastLogoutAt: updated.lastLogoutAt ? new Date(updated.lastLogoutAt).toISOString() : null,
      loginCount: updated.loginCount,
      lastLoginIp: updated.lastLoginIp,
      lastUserAgent: updated.lastUserAgent,
    },
  });
}
