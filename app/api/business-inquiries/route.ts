import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getClientMeta } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { businessInquirySchema } from "@/lib/validators";
import { BusinessInquiryModel } from "@/models/BusinessInquiry";

export async function POST(request: Request) {
  try {
    const { ipAddress } = getClientMeta(request);
    const rate = checkRateLimit(`business-inquiry:${ipAddress}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = businessInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    await connectDB();

    const inquiry = await BusinessInquiryModel.create({
      fullName: parsed.data.fullName,
      company: parsed.data.company,
      email: parsed.data.email,
      phone: parsed.data.phone,
      estimatedVolume: parsed.data.estimatedVolume,
      message: parsed.data.message,
      status: "new",
    });

    return NextResponse.json(
      {
        inquiry: {
          id: inquiry._id.toString(),
          fullName: inquiry.fullName,
          company: inquiry.company,
          email: inquiry.email,
          estimatedVolume: inquiry.estimatedVolume,
          status: inquiry.status,
          createdAt: inquiry.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Business inquiry error:", error);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
