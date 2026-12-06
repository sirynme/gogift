import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromRequest, requireUser } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validators";
import { UserModel } from "@/models/User";

export async function GET(request: Request) {
  try {
    const user = await getSessionFromRequest(request);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(request: Request) {
  const guard = await requireUser(request);
  if (guard.errorResponse) return guard.errorResponse;

  const body: unknown = await request.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  await connectDB();
  const updated = await UserModel.findByIdAndUpdate(
    guard.user.id,
    { $set: parsed.data },
    { returnDocument: "after" }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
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
      loginCount: updated.loginCount,
    },
  });
}
