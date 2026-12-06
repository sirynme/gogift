import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClientMeta,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validators";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";

export async function POST(request: Request) {
  try {
    const { ipAddress, userAgent } = getClientMeta(request);
    const rate = checkRateLimit(`register:${ipAddress}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again shortly." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    await connectDB();

    const existing = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const now = new Date();

    const created = await UserModel.create({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      passwordHash,
      role: "user",
      status: "active",
      currency: parsed.data.currency,
      isLoggedIn: true,
      lastLoginAt: now,
      loginCount: 1,
      lastLoginIp: ipAddress,
      lastUserAgent: userAgent,
    });

    await LoginLogModel.create({
      userId: created._id,
      email: created.email,
      role: created.role,
      action: "login",
      ipAddress,
      userAgent,
    });

    const token = await signSessionToken({
      sub: created._id.toString(),
      email: created.email,
      role: created.role,
      fullName: created.fullName,
    });

    const response = NextResponse.json(
      {
        user: {
          id: created._id.toString(),
          fullName: created.fullName,
          email: created.email,
          role: created.role,
          status: created.status,
          currency: created.currency,
          isLoggedIn: created.isLoggedIn,
          lastLoginAt: created.lastLoginAt?.toISOString() ?? null,
          loginCount: created.loginCount,
        },
      },
      { status: 201 }
    );

    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Unable to create account" }, { status: 500 });
  }
}
