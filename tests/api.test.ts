import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { connectDB, resetMongooseCache } from "@/lib/mongodb";
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";
import { GiftCardModel } from "@/models/GiftCard";
import { VoucherModel } from "@/models/Voucher";
import { OrderModel } from "@/models/Order";
import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { POST as logoutHandler } from "@/app/api/auth/logout/route";
import { POST as validateVoucherHandler } from "@/app/api/vouchers/validate/route";
import { POST as createOrderHandler } from "@/app/api/orders/route";
import { GET as adminUsersHandler } from "@/app/api/admin/users/route";
import { GET as giftCardsHandler } from "@/app/api/gift-cards/route";

let mongod: MongoMemoryServer;

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie") ?? "";
  const match = setCookie.match(new RegExp(`${AUTH_COOKIE_NAME}=([^;]+)`));
  return match ? `${AUTH_COOKIE_NAME}=${match[1]}` : "";
}

describe("GoGift.cash Backend API & Security Suite", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = "test-jwt-secret-key-for-vitest-at-least-32-chars";
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    resetMongooseCache();
    await connectDB();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    if (mongoose.connection.readyState === 1) {
      const collections = mongoose.connection.collections;
      for (const key of Object.keys(collections)) {
        await collections[key]?.deleteMany({});
      }
    }
  });

  it("hashes and verifies passwords with bcryptjs and signs/verifies JWTs with jose", async () => {
    const hash = await hashPassword("admin@123");
    expect(hash).not.toBe("admin@123");
    expect(await verifyPassword("admin@123", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);

    const token = await signSessionToken({
      sub: "507f1f77bcf86cd799439011",
      email: "admin@gogift.cash",
      role: "admin",
      fullName: "GoGift Admin",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.email).toBe("admin@gogift.cash");
    expect(decoded?.role).toBe("admin");
  });

  it("tracks loginCount, isLoggedIn, and LoginLog across register, failed login, login, and logout", async () => {
    const adminHash = await hashPassword("admin@123");
    await UserModel.create({
      fullName: "GoGift Admin",
      email: "admin@gogift.cash",
      passwordHash: adminHash,
      role: "admin",
      status: "active",
      currency: "USD",
    });

    // Register new customer
    const regRes = await registerHandler(
      new Request("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: "Test Customer",
          email: "customer@gogift.cash",
          password: "Password@123",
        }),
      })
    );
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as { user: Record<string, unknown> };
    expect(regBody.user.email).toBe("customer@gogift.cash");
    expect(regBody.user.passwordHash).toBeUndefined();
    expect(regBody.user.isLoggedIn).toBe(true);
    expect(regBody.user.loginCount).toBe(1);

    const customerCookie = extractSessionCookie(regRes);
    expect(customerCookie).toContain(AUTH_COOKIE_NAME);

    // Non-admin blocked from /api/admin/users with 403
    const forbiddenRes = await adminUsersHandler(
      new Request("http://localhost:3000/api/admin/users", {
        headers: { cookie: customerCookie },
      })
    );
    expect(forbiddenRes.status).toBe(403);

    // Failed login creates failed_login log
    const failRes = await loginHandler(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "admin@gogift.cash", password: "wrong-password" }),
      })
    );
    expect(failRes.status).toBe(401);

    // Admin login succeeds
    const adminLoginRes = await loginHandler(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "admin@gogift.cash", password: "admin@123" }),
      })
    );
    expect(adminLoginRes.status).toBe(200);
    const adminCookie = extractSessionCookie(adminLoginRes);

    // Admin can fetch users & passwordHash is never exposed
    const adminUsersRes = await adminUsersHandler(
      new Request("http://localhost:3000/api/admin/users", {
        headers: { cookie: adminCookie },
      })
    );
    expect(adminUsersRes.status).toBe(200);
    const adminUsersJson = (await adminUsersRes.json()) as {
      users: Array<Record<string, unknown>>;
    };
    expect(adminUsersJson.users.length).toBe(2);
    for (const u of adminUsersJson.users) {
      expect(u.passwordHash).toBeUndefined();
    }

    // Customer logout updates isLoggedIn and writes logout log
    const logoutRes = await logoutHandler(
      new Request("http://localhost:3000/api/auth/logout", {
        method: "POST",
        headers: { cookie: customerCookie },
      })
    );
    expect(logoutRes.status).toBe(200);

    const customerDoc = await UserModel.findOne({ email: "customer@gogift.cash" }).lean();
    expect(customerDoc?.isLoggedIn).toBe(false);

    const logs = await LoginLogModel.find().lean();
    expect(logs.some((l) => l.action === "failed_login")).toBe(true);
    expect(logs.some((l) => l.action === "logout")).toBe(true);
  });

  it("validates vouchers (PIN required vs SGK- no-PIN rule) and deducts balances atomically on order", async () => {
    const expiresAt = new Date(Date.now() + 86_400_000);
    await VoucherModel.create([
      {
        code: "GGC-100-TEST",
        pin: "1234",
        type: "global",
        initialAmount: 100,
        remainingBalance: 100,
        currency: "USD",
        status: "active",
        expiresAt,
      },
      {
        code: "SGK-50-TEST",
        pin: null,
        type: "super",
        initialAmount: 50,
        remainingBalance: 50,
        currency: "USD",
        status: "active",
        expiresAt,
      },
    ]);

    const card = await GiftCardModel.create({
      slug: "apple",
      name: "Apple Gift Card",
      brand: "Apple",
      category: "Tech",
      description: "Apple Store and services gift card.",
      redemptionInstructions: "Redeem in App Store.",
      denominations: [25, 50, 100, 150],
      minAmount: 10,
      maxAmount: 500,
      currency: "USD",
      deliveryTypes: ["email", "sms"],
      featured: true,
      popular: true,
      accentColor: "#18181B",
      logoText: "Apple",
      active: true,
    });

    // Invalid PIN rejected
    const badPinRes = await validateVoucherHandler(
      new Request("http://localhost:3000/api/vouchers/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: "GGC-100-TEST", pin: "0000" }),
      })
    );
    expect(badPinRes.status).toBe(401);

    // Valid GGC voucher with PIN succeeds
    const goodPinRes = await validateVoucherHandler(
      new Request("http://localhost:3000/api/vouchers/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: "GGC-100-TEST", pin: "1234" }),
      })
    );
    expect(goodPinRes.status).toBe(200);

    // SGK- voucher succeeds with empty PIN
    const sgkRes = await validateVoucherHandler(
      new Request("http://localhost:3000/api/vouchers/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: "SGK-50-TEST", pin: "" }),
      })
    );
    expect(sgkRes.status).toBe(200);

    // Place order of $120 using GGC-100-TEST ($100) -> $20 remaining paid
    const orderRes = await createOrderHandler(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerEmail: "buyer@gogift.cash",
          currency: "USD",
          items: [
            {
              giftCardId: card._id.toString(),
              amount: 120,
              quantity: 1,
              deliveryType: "email",
              recipientEmail: "friend@gogift.cash",
              greetingMessage: "Enjoy!",
              greetingTheme: "birthday",
            },
          ],
          vouchers: [{ code: "GGC-100-TEST", pin: "1234" }],
        }),
      })
    );
    expect(orderRes.status).toBe(201);
    const orderJson = (await orderRes.json()) as {
      order: { totalAmount: number; voucherDiscount: number; amountPaid: number; items: Array<{ issuedCode: string }> };
    };
    expect(orderJson.order.totalAmount).toBe(120);
    expect(orderJson.order.voucherDiscount).toBe(100);
    expect(orderJson.order.amountPaid).toBe(20);
    expect(orderJson.order.items[0]?.issuedCode).toBeTruthy();

    const updatedVoucher = await VoucherModel.findOne({ code: "GGC-100-TEST" }).lean();
    expect(updatedVoucher?.remainingBalance).toBe(0);
    expect(updatedVoucher?.status).toBe("redeemed");
    expect(await OrderModel.countDocuments()).toBe(1);
  });

  it("returns 422 on invalid zod payloads and safely handles regex/NoSQL injection strings", async () => {
    const invalidRes = await registerHandler(
      new Request("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fullName: "A", email: "not-an-email", password: "123" }),
      })
    );
    expect(invalidRes.status).toBe(422);

    const regexSearchRes = await giftCardsHandler(
      new Request("http://localhost:3000/api/gift-cards?q=.*%24%5B%5D(")
    );
    expect(regexSearchRes.status).toBe(200);
  });
});
