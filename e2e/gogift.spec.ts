import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { readFileSync, existsSync } from "node:fs";

function loadEnvUri(): string {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("MONGODB_URI=")) {
        return trimmed.slice("MONGODB_URI=".length).trim();
      }
    }
  }
  return "mongodb://gogift_admin:gogift_secret@localhost:27017/gogift_cash?authSource=admin";
}

async function assertCleanLayoutAndCapture(
  page: Page,
  name: string,
  viewport: { width: number; height: number },
  suffix: "mobile" | "desktop"
) {
  await page.setViewportSize(viewport);
  await page.waitForTimeout(250);
  const metrics = await page.evaluate(() => ({
    title: document.title,
    h1Count: document.querySelectorAll("h1").length,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));

  expect(metrics.title.length).toBeGreaterThan(0);
  expect(metrics.h1Count).toBe(1);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

  fs.mkdirSync(path.resolve("qa-screenshots"), { recursive: true });
  await page.screenshot({
    path: `qa-screenshots/e2e-${name}-${suffix}.png`,
    fullPage: true,
  });
}

test.describe("GoGift.cash End-to-End & Visual QA Suite", () => {
  test.beforeAll(async () => {
    // Ensure GGC-100-TEST and SGK-50-TEST have full balance for repeatable E2E runs
    const uri = loadEnvUri();
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    if (db) {
      await db.collection("vouchers").updateOne(
        { code: "GGC-100-TEST" },
        {
          $set: {
            remainingBalance: 100,
            status: "active",
            pin: "1234",
          },
        }
      );
      await db.collection("vouchers").updateOne(
        { code: "SGK-50-TEST" },
        {
          $set: {
            remainingBalance: 50,
            status: "active",
            pin: null,
          },
        }
      );
    }
    await mongoose.disconnect();
  });

  test("Consumer E2E: shop -> customize -> add to cart -> redeem GGC-100-TEST -> checkout -> verify in dashboard", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // Sign in as customer Sarah Chen so order links cleanly to /dashboard
    await page.goto("/login");
    await page.fill("#login-email", "sarah.chen@example.com");
    await page.fill("#login-password", "Password@123");
    await Promise.all([
      page.waitForURL("**/dashboard"),
      page.getByRole("button", { name: "Sign In" }).click(),
    ]);

    // Browse /shop
    await page.goto("/shop");
    await assertCleanLayoutAndCapture(page, "shop", { width: 375, height: 812 }, "mobile");
    await assertCleanLayoutAndCapture(page, "shop", { width: 1440, height: 900 }, "desktop");

    await page.fill("#shop-search-input", "Apple");
    await page.waitForTimeout(350);
    await page.getByRole("link", { name: "Apple Gift Card" }).first().click();
    await page.waitForURL("**/gift-cards/apple");

    // Customize gift card ($100) + greeting message + add to bag
    await page.getByRole("button", { name: "$100.00" }).click();
    await page.fill("#recipient-email-input", "friend@gogift.cash");
    await page.fill("#greeting-message-input", "Happy Birthday from GoGift.cash!");
    await page.getByRole("button", { name: "Add to Gift Bag" }).click();

    await expect(page.getByRole("dialog", { name: "Shopping cart" })).toBeVisible();
    await page.keyboard.press("Escape");

    // Redeem GGC-100-TEST (PIN 1234) on /redeem
    await page.goto("/redeem");
    await page.fill("#voucher-code-input", "GGC-100-TEST");
    await page.fill("#voucher-pin-input", "1234");
    await page.getByRole("button", { name: "Add to Balance" }).click();
    await expect(page.getByText(/Added GGC-100-TEST/i)).toBeVisible();
    await assertCleanLayoutAndCapture(page, "redeem", { width: 375, height: 812 }, "mobile");
    await assertCleanLayoutAndCapture(page, "redeem", { width: 1440, height: 900 }, "desktop");

    // Complete checkout
    await page.goto("/checkout");
    await expect(page.getByText("100% Covered by GoGift.cash Voucher Credit")).toBeVisible();
    await page.getByRole("button", { name: /Complete Order/i }).click();

    await expect(page.getByRole("heading", { name: /Your Gift Cards Are Ready!/i })).toBeVisible();
    const issuedCodeEl = page.locator("code").first();
    const issuedCode = (await issuedCodeEl.innerText()).trim();
    expect(issuedCode.length).toBeGreaterThan(8);

    // Verify order & issued code in /dashboard
    await page.goto("/dashboard");
    await expect(page.getByText(/Apple Gift Card/i).first()).toBeVisible();
    await assertCleanLayoutAndCapture(page, "dashboard", { width: 375, height: 812 }, "mobile");
    await assertCleanLayoutAndCapture(page, "dashboard", { width: 1440, height: 900 }, "desktop");

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test("Admin E2E: register customer -> admin monitors Logged In user & LoginLogs -> creates voucher -> regular user blocked from /admin", async ({
    browser,
  }) => {
    const uniqueEmail = `e2e.user.${Date.now()}@gogift.cash`;
    const voucherCode = `SGK-E2E-${Date.now().toString().slice(-5)}`;

    // Context 1: New Customer registers & stays logged in
    const customerCtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const customerPage = await customerCtx.newPage();

    await customerPage.goto("/register");
    await customerPage.fill("#reg-fullname", "E2E Customer");
    await customerPage.fill("#reg-email", uniqueEmail);
    await customerPage.fill("#reg-password", "Customer@123");
    await Promise.all([
      customerPage.waitForURL("**/dashboard"),
      customerPage.getByRole("button", { name: "Create Account" }).click(),
    ]);

    // Verify regular user cannot access /admin or /api/admin/users
    await customerPage.goto("/admin");
    await expect(customerPage).toHaveURL(/\/dashboard/);
    const adminApiStatus = await customerPage.evaluate(async () => {
      const res = await fetch("/api/admin/users");
      return res.status;
    });
    expect(adminApiStatus).toBe(403);

    // Context 2: Admin logs in as admin@gogift.cash / admin@123
    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminPage = await adminCtx.newPage();
    const adminConsoleErrors: string[] = [];
    adminPage.on("console", (msg) => {
      if (msg.type() === "error") adminConsoleErrors.push(msg.text());
    });

    await adminPage.goto("/login");
    await adminPage.fill("#login-email", "admin@gogift.cash");
    await adminPage.fill("#login-password", "admin@123");
    await Promise.all([
      adminPage.waitForURL("**/admin"),
      adminPage.getByRole("button", { name: "Sign In" }).click(),
    ]);

    await assertCleanLayoutAndCapture(adminPage, "admin-overview", { width: 375, height: 812 }, "mobile");
    await assertCleanLayoutAndCapture(adminPage, "admin-overview", { width: 1440, height: 900 }, "desktop");

    // Verify newly registered & logged-in customer appears in /admin/users with Logged In badge
    await adminPage.goto("/admin/users");
    await adminPage.fill("#admin-users-search", uniqueEmail);
    await adminPage.waitForTimeout(400);

    const userRow = adminPage.locator("tr", { hasText: uniqueEmail });
    await expect(userRow).toBeVisible();
    await expect(userRow.getByText("Logged In")).toBeVisible();
    await assertCleanLayoutAndCapture(adminPage, "admin-users", { width: 375, height: 812 }, "mobile");
    await assertCleanLayoutAndCapture(adminPage, "admin-users", { width: 1440, height: 900 }, "desktop");

    // Inspect their login event in /admin/logs
    await adminPage.goto("/admin/logs");
    await adminPage.fill("#admin-logs-search", uniqueEmail);
    await adminPage.waitForTimeout(400);
    await expect(adminPage.locator("tr", { hasText: uniqueEmail }).first()).toBeVisible();
    await assertCleanLayoutAndCapture(adminPage, "admin-logs", { width: 1440, height: 900 }, "desktop");

    // Create a new Super Gift Card voucher in /admin/vouchers
    await adminPage.goto("/admin/vouchers");
    await adminPage.fill("#v-code", voucherCode);
    await adminPage.selectOption("#v-type", "super");
    await adminPage.fill("#v-amount", "75");
    await adminPage.getByRole("button", { name: "Create Voucher" }).click();
    await expect(adminPage.getByText(new RegExp(`Created voucher ${voucherCode}`))).toBeVisible();
    await assertCleanLayoutAndCapture(adminPage, "admin-vouchers", { width: 1440, height: 900 }, "desktop");

    // Check /admin/orders
    await adminPage.goto("/admin/orders");
    await assertCleanLayoutAndCapture(adminPage, "admin-orders", { width: 1440, height: 900 }, "desktop");

    expect(adminConsoleErrors).toEqual([]);
    await customerCtx.close();
    await adminCtx.close();
  });

  test("Public routes render cleanly on mobile & desktop with zero overflow", async ({ page }) => {
    const routes = [
      { name: "home", path: "/" },
      { name: "business", path: "/business" },
      { name: "login", path: "/login" },
      { name: "register", path: "/register" },
    ];

    for (const r of routes) {
      await page.goto(r.path, { waitUntil: "networkidle" });
      await assertCleanLayoutAndCapture(page, r.name, { width: 375, height: 812 }, "mobile");
      await assertCleanLayoutAndCapture(page, r.name, { width: 1440, height: 900 }, "desktop");
    }
  });
});
