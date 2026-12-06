import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { UserModel, type CurrencyCode, type UserRole, type UserStatus } from "@/models/User";

export const AUTH_COOKIE_NAME = "gogift_session";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  fullName: string;
}

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  currency: CurrencyCode;
  isLoggedIn: boolean;
  lastLoginAt: string | null;
  loginCount: number;
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "test") {
      return new TextEncoder().encode("test-jwt-secret-key-for-vitest-at-least-32-chars");
    }
    throw new Error("JWT_SECRET environment variable is not defined");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    fullName: payload.fullName,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "user" && payload.role !== "admin") ||
      typeof payload.fullName !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      fullName: payload.fullName,
    };
  } catch {
    return null;
  }
}

export function getAuthCookieOptions() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const isLocalHttp = appUrl.startsWith("http://localhost") || appUrl.startsWith("http://127.0.0.1");
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && !isLocalHttp,
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  };
}

export function getClientMeta(request: Request | NextRequest): {
  ipAddress: string;
  userAgent: string;
} {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ipAddress = (forwarded ? forwarded.split(",")[0]?.trim() : realIp?.trim()) || "127.0.0.1";
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) || "unknown";
  return { ipAddress, userAgent };
}

export async function getSessionFromCookies(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const decoded = await verifySessionToken(token);
  if (!decoded) {
    return null;
  }

  await connectDB();
  const user = await UserModel.findById(decoded.sub).lean();
  if (!user || user.status !== "active") {
    return null;
  }

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    currency: user.currency,
    isLoggedIn: user.isLoggedIn,
    lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
    loginCount: user.loginCount,
  };
}

export async function getSessionFromRequest(request: Request): Promise<SafeUser | null> {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`));

  const token = match ? decodeURIComponent(match.slice(AUTH_COOKIE_NAME.length + 1)) : null;
  if (!token) {
    return null;
  }

  const decoded = await verifySessionToken(token);
  if (!decoded) {
    return null;
  }

  await connectDB();
  const user = await UserModel.findById(decoded.sub).lean();
  if (!user || user.status !== "active") {
    return null;
  }

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    currency: user.currency,
    isLoggedIn: user.isLoggedIn,
    lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt).toISOString() : null,
    loginCount: user.loginCount,
  };
}

export async function requireUser(request: Request): Promise<
  | { user: SafeUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionFromRequest(request);
  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { user };
}

export async function requireAdmin(request: Request): Promise<
  | { user: SafeUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionFromRequest(request);
  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (user.role !== "admin") {
    return {
      errorResponse: NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 }),
    };
  }
  return { user };
}
