import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClientMeta,
  getSessionFromRequest,
} from "@/lib/auth";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    if (session) {
      await connectDB();
      const { ipAddress, userAgent } = getClientMeta(request);
      const now = new Date();

      await UserModel.findByIdAndUpdate(session.id, {
        $set: {
          isLoggedIn: false,
          lastLogoutAt: now,
        },
      });

      await LoginLogModel.create({
        userId: session.id,
        email: session.email,
        role: session.role,
        action: "logout",
        ipAddress,
        userAgent,
      });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(AUTH_COOKIE_NAME, "", {
      ...getAuthCookieOptions(),
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error("Logout error:", error);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(AUTH_COOKIE_NAME, "", {
      ...getAuthCookieOptions(),
      maxAge: 0,
    });
    return response;
  }
}
