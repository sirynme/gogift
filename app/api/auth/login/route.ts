import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClientMeta,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";

export async function POST(request: Request) {
  try {
    const { ipAddress, userAgent } = getClientMeta(request);
    const rate = checkRateLimit(`login:${ipAddress}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again shortly." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    await connectDB();

    const user = await UserModel.findOne({ email: parsed.data.email }).select("+passwordHash");
    if (!user) {
      await LoginLogModel.create({
        userId: null,
        email: parsed.data.email,
        role: "unknown",
        action: "failed_login",
        ipAddress,
        userAgent,
      });
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      await LoginLogModel.create({
        userId: user._id,
        email: user.email,
        role: user.role,
        action: "failed_login",
        ipAddress,
        userAgent,
      });
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    if (user.status === "suspended") {
      await LoginLogModel.create({
        userId: user._id,
        email: user.email,
        role: user.role,
        action: "failed_login",
        ipAddress,
        userAgent,
      });
      return NextResponse.json(
        { error: "Account is suspended. Contact support@gogift.cash." },
        { status: 403 }
      );
    }

    const now = new Date();
    const updated = await UserModel.findByIdAndUpdate(
      user._id,
      {
        $set: {
          isLoggedIn: true,
          lastLoginAt: now,
          lastLoginIp: ipAddress,
          lastUserAgent: userAgent,
        },
        $inc: { loginCount: 1 },
      },
      { returnDocument: "after" }
    ).lean();

    await LoginLogModel.create({
      userId: user._id,
      email: user.email,
      role: user.role,
      action: "login",
      ipAddress,
      userAgent,
    });

    const token = await signSessionToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        fullName: updated?.fullName ?? user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
        currency: updated?.currency ?? user.currency,
        isLoggedIn: true,
        lastLoginAt: now.toISOString(),
        loginCount: updated?.loginCount ?? user.loginCount + 1,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to sign in" }, { status: 500 });
  }
}
