import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User";
import { LoginLogModel } from "../models/LoginLog";
import { GiftCardModel, type GiftCardCategory, type DeliveryType } from "../models/GiftCard";
import { VoucherModel } from "../models/Voucher";
import { OrderModel } from "../models/Order";
import { BusinessInquiryModel } from "../models/BusinessInquiry";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

interface GiftCardSeed {
  slug: string;
  name: string;
  brand: string;
  category: GiftCardCategory;
  description: string;
  redemptionInstructions: string;
  denominations: number[];
  minAmount: number;
  maxAmount: number;
  deliveryTypes: DeliveryType[];
  featured: boolean;
  popular: boolean;
  accentColor: string;
  logoText: string;
}

const GIFT_CARDS: GiftCardSeed[] = [
  {
    slug: "the-global-gift-card",
    name: "The Global Gift Card",
    brand: "GoGift.cash",
    category: "Super & Global",
    description:
      "One versatile digital voucher redeemable across 150+ leading international retail, gaming, dining, and travel brands on GoGift.cash.",
    redemptionInstructions:
      "Visit https://gogift.cash/redeem, enter your GGC voucher code and 4-digit PIN, and exchange your balance for any brand gift card.",
    denominations: [25, 50, 100, 200, 500],
    minAmount: 10,
    maxAmount: 1000,
    deliveryTypes: ["email", "sms", "physical"],
    featured: true,
    popular: true,
    accentColor: "#4F46E5",
    logoText: "GLOBAL",
  },
  {
    slug: "super-gift-card",
    name: "Super Gift Card",
    brand: "GoGift.cash",
    category: "Super & Global",
    description:
      "Let your recipient choose exactly what they love. Redeemable instantly on GoGift.cash with no PIN required for SGK- prefixed vouchers.",
    redemptionInstructions:
      "Go to https://gogift.cash/redeem, enter your SGK- voucher code (leave PIN blank), and swap into one or multiple brand cards.",
    denominations: [20, 50, 75, 150, 250],
    minAmount: 10,
    maxAmount: 500,
    deliveryTypes: ["email", "sms", "physical"],
    featured: true,
    popular: true,
    accentColor: "#F43F5E",
    logoText: "SUPER",
  },
  {
    slug: "apple",
    name: "Apple Gift Card",
    brand: "Apple",
    category: "Tech",
    description:
      "Everything Apple — App Store, Apple Music, Apple TV+, iCloud+, apps, games, and Apple hardware accessories.",
    redemptionInstructions:
      "Open the App Store or Apple Account settings on iPhone, iPad, or Mac and tap Redeem Gift Card or Code.",
    denominations: [15, 25, 50, 100, 200],
    minAmount: 10,
    maxAmount: 500,
    deliveryTypes: ["email", "sms"],
    featured: true,
    popular: true,
    accentColor: "#18181B",
    logoText: "Apple",
  },
  {
    slug: "amazon",
    name: "Amazon Gift Card",
    brand: "Amazon",
    category: "Shopping",
    description:
      "Millions of items across electronics, books, home essentials, fashion, and everyday favorites with instant digital delivery.",
    redemptionInstructions:
      "Sign in to your Amazon account, open Gift Cards -> Redeem a Gift Card, and enter your issued claim code.",
    denominations: [25, 50, 100, 150, 250],
    minAmount: 10,
    maxAmount: 500,
    deliveryTypes: ["email", "sms"],
    featured: true,
    popular: true,
    accentColor: "#EA580C",
    logoText: "amazon",
  },
  {
    slug: "zalando",
    name: "Zalando Gift Card",
    brand: "Zalando",
    category: "Fashion",
    description:
      "Discover thousands of curated fashion, footwear, and beauty brands with free delivery and hassle-free returns.",
    redemptionInstructions:
      "Add your Zalando voucher code at checkout or save it directly inside the Vouchers section of your Zalando account.",
    denominations: [25, 50, 100, 150],
    minAmount: 15,
    maxAmount: 300,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#F97316",
    logoText: "ZALANDO",
  },
  {
    slug: "adidas",
    name: "Adidas Gift Card",
    brand: "Adidas",
    category: "Fashion",
    description:
      "Performance sportswear, Originals streetwear, running footwear, and training gear straight from Adidas.",
    redemptionInstructions:
      "Apply your 19-digit Adidas gift card code and PIN at online checkout or scan the barcode in participating Adidas stores.",
    denominations: [25, 50, 100, 150],
    minAmount: 15,
    maxAmount: 300,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#0F172A",
    logoText: "adidas",
  },
  {
    slug: "nike",
    name: "Nike Gift Card",
    brand: "Nike",
    category: "Fashion",
    description:
      "Fuel every workout and street style look with sneakers, Jordan gear, and custom Nike By You releases.",
    redemptionInstructions:
      "Select 'Have a Gift Card?' during checkout on Nike.com or in the Nike App and enter your digital card number.",
    denominations: [25, 50, 100, 200],
    minAmount: 15,
    maxAmount: 500,
    deliveryTypes: ["email", "sms"],
    featured: true,
    popular: true,
    accentColor: "#111827",
    logoText: "NIKE",
  },
  {
    slug: "steam",
    name: "Steam Wallet Code",
    brand: "Steam",
    category: "Gaming",
    description:
      "Instant funds for thousands of PC games, DLCs, in-game items, and Steam Community Market purchases.",
    redemptionInstructions:
      "Open Steam, click your account name -> Account Details -> Add funds to your Steam Wallet -> Redeem a Steam Gift Card.",
    denominations: [10, 20, 50, 100],
    minAmount: 10,
    maxAmount: 200,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#1E3A8A",
    logoText: "STEAM",
  },
  {
    slug: "playstation",
    name: "PlayStation Store Card",
    brand: "PlayStation",
    category: "Gaming",
    description:
      "Top up your PlayStation Network wallet for PS5 & PS4 full games, add-ons, and PlayStation Plus memberships.",
    redemptionInstructions:
      "Go to PlayStation Store on your console or web browser, select Redeem Codes, and enter your 12-character voucher.",
    denominations: [10, 25, 50, 100],
    minAmount: 10,
    maxAmount: 250,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#1D4ED8",
    logoText: "PSN",
  },
  {
    slug: "xbox",
    name: "Xbox Digital Gift Card",
    brand: "Xbox",
    category: "Gaming",
    description:
      "Unlock Xbox Series X|S games, Game Pass Ultimate, add-ons, and Microsoft Store entertainment.",
    redemptionInstructions:
      "Sign in at redeem.microsoft.com or on your Xbox console and enter the 25-character digital code.",
    denominations: [15, 25, 50, 100],
    minAmount: 10,
    maxAmount: 250,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#15803D",
    logoText: "XBOX",
  },
  {
    slug: "spotify",
    name: "Spotify Premium Card",
    brand: "Spotify",
    category: "Entertainment",
    description:
      "Ad-free music, offline listening, curated podcasts, and audiobooks with Spotify Premium.",
    redemptionInstructions:
      "Visit spotify.com/redeem, sign into your Spotify account, and enter your digital PIN code.",
    denominations: [10, 30, 60, 99],
    minAmount: 10,
    maxAmount: 120,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#16A34A",
    logoText: "Spotify",
  },
  {
    slug: "netflix",
    name: "Netflix Gift Card",
    brand: "Netflix",
    category: "Entertainment",
    description:
      "Stream award-winning series, films, documentaries, and mobile games with no credit card required.",
    redemptionInstructions:
      "Open netflix.com/redeem and enter your code to apply credit directly to a new or existing Netflix subscription.",
    denominations: [25, 50, 100],
    minAmount: 15,
    maxAmount: 200,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#DC2626",
    logoText: "NETFLIX",
  },
  {
    slug: "airbnb",
    name: "Airbnb Gift Card",
    brand: "Airbnb",
    category: "Travel & Experiences",
    description:
      "Unlock unique stays, boutique homes, and local Experiences across 220+ countries and regions.",
    redemptionInstructions:
      "Sign in to Airbnb, visit Account -> Payments & Payouts -> Credits & Coupons -> Redeem a gift card.",
    denominations: [50, 100, 200, 500],
    minAmount: 25,
    maxAmount: 1000,
    deliveryTypes: ["email", "sms"],
    featured: true,
    popular: true,
    accentColor: "#E11D48",
    logoText: "airbnb",
  },
  {
    slug: "uber",
    name: "Uber & Uber Eats Card",
    brand: "Uber",
    category: "Travel & Experiences",
    description:
      "Use for rides around town or food and grocery delivery with Uber Eats — one balance for both apps.",
    redemptionInstructions:
      "Open the Uber or Uber Eats app, tap Account -> Wallet -> Add Funds -> Gift Card, and paste your code.",
    denominations: [25, 50, 100, 150],
    minAmount: 15,
    maxAmount: 300,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#09090B",
    logoText: "Uber",
  },
  {
    slug: "rituals",
    name: "Rituals Gift Card",
    brand: "Rituals",
    category: "Fashion",
    description:
      "Luxury bath, body, skincare, and home fragrance collections crafted to transform daily routines.",
    redemptionInstructions:
      "Redeem online at checkout or present your digital gift code at any Rituals boutique.",
    denominations: [25, 50, 75, 100],
    minAmount: 15,
    maxAmount: 250,
    deliveryTypes: ["email", "physical"],
    featured: false,
    popular: false,
    accentColor: "#78350F",
    logoText: "RITUALS",
  },
  {
    slug: "foot-locker",
    name: "Foot Locker Gift Card",
    brand: "Foot Locker",
    category: "Fashion",
    description:
      "Limited-edition sneakers, basketball classics, and athletic apparel from top global footwear labels.",
    redemptionInstructions:
      "Enter the gift card number and PIN at checkout online or scan in-store at participating Foot Locker locations.",
    denominations: [25, 50, 100, 150],
    minAmount: 20,
    maxAmount: 300,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#1F2937",
    logoText: "Foot Locker",
  },
  {
    slug: "hm",
    name: "H&M Gift Card",
    brand: "H&M",
    category: "Fashion",
    description:
      "Everyday essentials, seasonal fashion collections, and H&M Home decor in stores and online.",
    redemptionInstructions:
      "Select Gift Card as payment at H&M checkout online or scan the digital barcode at the register.",
    denominations: [20, 40, 75, 100],
    minAmount: 10,
    maxAmount: 250,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#B91C1C",
    logoText: "H&M",
  },
  {
    slug: "starbucks",
    name: "Starbucks Card",
    brand: "Starbucks",
    category: "Food & Dining",
    description:
      "Handcrafted espresso drinks, cold brews, teas, bakery treats, and seasonal favorites.",
    redemptionInstructions:
      "Add the 16-digit card number and security code inside the Starbucks mobile app or scan in store.",
    denominations: [10, 25, 50, 100],
    minAmount: 10,
    maxAmount: 200,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#065F46",
    logoText: "STARBUCKS",
  },
  {
    slug: "ikea",
    name: "IKEA Gift Card",
    brand: "IKEA",
    category: "Shopping",
    description:
      "Smart Scandinavian furniture, lighting, kitchenware, and home organization essentials.",
    redemptionInstructions:
      "Apply your IKEA gift card number and PIN during online checkout or scan at any IKEA store checkout.",
    denominations: [25, 50, 100, 250],
    minAmount: 15,
    maxAmount: 500,
    deliveryTypes: ["email", "physical"],
    featured: false,
    popular: false,
    accentColor: "#1E40AF",
    logoText: "IKEA",
  },
  {
    slug: "sephora",
    name: "Sephora Gift Card",
    brand: "Sephora",
    category: "Fashion",
    description:
      "Iconic skincare, makeup, fragrance, and clean beauty favorites from leading prestige brands.",
    redemptionInstructions:
      "Enter your 16-digit card number and 8-digit PIN at Sephora checkout online or present in-store.",
    denominations: [25, 50, 100, 150],
    minAmount: 15,
    maxAmount: 300,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: true,
    accentColor: "#0F172A",
    logoText: "SEPHORA",
  },
  {
    slug: "nintendo-eshop",
    name: "Nintendo eShop Card",
    brand: "Nintendo",
    category: "Gaming",
    description:
      "Download Nintendo Switch games, expansion passes, and indie titles directly from the Nintendo eShop.",
    redemptionInstructions:
      "Open Nintendo eShop on your Switch console, select Enter Code, and type your 16-character code.",
    denominations: [10, 20, 35, 50],
    minAmount: 10,
    maxAmount: 150,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#E11D48",
    logoText: "Nintendo",
  },
  {
    slug: "doordash",
    name: "DoorDash Gift Card",
    brand: "DoorDash",
    category: "Food & Dining",
    description:
      "Fast delivery from thousands of local restaurants, coffee shops, and neighborhood grocery stores.",
    redemptionInstructions:
      "Open the DoorDash app -> Account -> Gift Card -> Redeem and enter your PIN to add credits.",
    denominations: [25, 50, 100],
    minAmount: 15,
    maxAmount: 250,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#DC2626",
    logoText: "DOORDASH",
  },
  {
    slug: "google-play",
    name: "Google Play Gift Code",
    brand: "Google",
    category: "Tech",
    description:
      "Apps, games, movies, books, and in-app subscriptions across Android devices and Google TV.",
    redemptionInstructions:
      "Open the Google Play Store app, tap your profile icon -> Payments & subscriptions -> Redeem code.",
    denominations: [10, 25, 50, 100],
    minAmount: 10,
    maxAmount: 200,
    deliveryTypes: ["email", "sms"],
    featured: false,
    popular: false,
    accentColor: "#0284C7",
    logoText: "Google Play",
  },
  {
    slug: "booking-experiences",
    name: "Flight & Hotel Travel Card",
    brand: "GoTravel",
    category: "Travel & Experiences",
    description:
      "Flexible travel credits for boutique hotels, city breaks, airport lounges, and guided excursions.",
    redemptionInstructions:
      "Enter your GoTravel voucher code on the partner checkout page or convert via GoGift.cash Redeem.",
    denominations: [50, 100, 250, 500],
    minAmount: 25,
    maxAmount: 1000,
    deliveryTypes: ["email", "physical"],
    featured: false,
    popular: false,
    accentColor: "#0369A1",
    logoText: "GoTravel",
  },
];

export async function runSeed() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required to run seed");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB for seeding...");

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  // 1. Admin user
  const adminHash = await bcrypt.hash("admin@123", 10);
  const adminUser = await UserModel.findOneAndUpdate(
    { email: "admin@gogift.cash" },
    {
      $set: {
        fullName: "GoGift Admin",
        email: "admin@gogift.cash",
        passwordHash: adminHash,
        role: "admin",
        status: "active",
        currency: "USD",
      },
      $setOnInsert: {
        isLoggedIn: false,
        loginCount: 3,
        lastLoginAt: hoursAgo(4),
        lastLoginIp: "192.168.1.10",
        lastUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // 2. Sample regular users
  const customerHash = await bcrypt.hash("Password@123", 10);
  const sampleUsersData = [
    {
      fullName: "Sarah Chen",
      email: "sarah.chen@example.com",
      currency: "USD" as const,
      isLoggedIn: true,
      loginCount: 8,
      lastLoginAt: hoursAgo(1),
      lastLogoutAt: daysAgo(1),
      lastLoginIp: "203.0.113.42",
      lastUserAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      status: "active" as const,
    },
    {
      fullName: "Marcus Vance",
      email: "marcus.vance@example.com",
      currency: "EUR" as const,
      isLoggedIn: true,
      loginCount: 5,
      lastLoginAt: hoursAgo(3),
      lastLogoutAt: daysAgo(2),
      lastLoginIp: "198.51.100.19",
      lastUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      status: "active" as const,
    },
    {
      fullName: "Ayesha Khan",
      email: "ayesha.khan@example.com",
      currency: "PKR" as const,
      isLoggedIn: false,
      loginCount: 4,
      lastLoginAt: daysAgo(1),
      lastLogoutAt: hoursAgo(18),
      lastLoginIp: "192.0.2.88",
      lastUserAgent: "Mozilla/5.0 (Linux; Android 15)",
      status: "active" as const,
    },
    {
      fullName: "Lucas Meyer",
      email: "lucas.meyer@example.com",
      currency: "GBP" as const,
      isLoggedIn: true,
      loginCount: 11,
      lastLoginAt: hoursAgo(2),
      lastLogoutAt: daysAgo(3),
      lastLoginIp: "203.0.113.99",
      lastUserAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      status: "active" as const,
    },
    {
      fullName: "Priya Patel",
      email: "priya.patel@example.com",
      currency: "USD" as const,
      isLoggedIn: false,
      loginCount: 2,
      lastLoginAt: daysAgo(4),
      lastLogoutAt: daysAgo(4),
      lastLoginIp: "198.51.100.77",
      lastUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      status: "active" as const,
    },
  ];

  const seededUsers = [];
  for (const u of sampleUsersData) {
    const doc = await UserModel.findOneAndUpdate(
      { email: u.email },
      {
        $set: {
          fullName: u.fullName,
          role: "user",
          status: u.status,
          currency: u.currency,
        },
        $setOnInsert: {
          passwordHash: customerHash,
          isLoggedIn: u.isLoggedIn,
          loginCount: u.loginCount,
          lastLoginAt: u.lastLoginAt,
          lastLogoutAt: u.lastLogoutAt,
          lastLoginIp: u.lastLoginIp,
          lastUserAgent: u.lastUserAgent,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    seededUsers.push(doc);
  }

  // 3. Seed LoginLogs idempotently if empty
  const existingLogCount = await LoginLogModel.countDocuments();
  if (existingLogCount === 0) {
    await LoginLogModel.insertMany([
      {
        userId: adminUser._id,
        email: adminUser.email,
        role: "admin",
        action: "login",
        ipAddress: "192.168.1.10",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: hoursAgo(4),
      },
      {
        userId: seededUsers[0]._id,
        email: seededUsers[0].email,
        role: "user",
        action: "login",
        ipAddress: "203.0.113.42",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
        createdAt: hoursAgo(1),
      },
      {
        userId: seededUsers[1]._id,
        email: seededUsers[1].email,
        role: "user",
        action: "login",
        ipAddress: "198.51.100.19",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: hoursAgo(3),
      },
      {
        userId: seededUsers[2]._id,
        email: seededUsers[2].email,
        role: "user",
        action: "login",
        ipAddress: "192.0.2.88",
        userAgent: "Mozilla/5.0 (Linux; Android 15)",
        createdAt: daysAgo(1),
      },
      {
        userId: seededUsers[2]._id,
        email: seededUsers[2].email,
        role: "user",
        action: "logout",
        ipAddress: "192.0.2.88",
        userAgent: "Mozilla/5.0 (Linux; Android 15)",
        createdAt: hoursAgo(18),
      },
      {
        userId: seededUsers[3]._id,
        email: seededUsers[3].email,
        role: "user",
        action: "login",
        ipAddress: "203.0.113.99",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        createdAt: hoursAgo(2),
      },
      {
        userId: seededUsers[4]._id,
        email: seededUsers[4].email,
        role: "user",
        action: "failed_login",
        ipAddress: "198.51.100.77",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: daysAgo(2),
      },
      {
        userId: seededUsers[4]._id,
        email: seededUsers[4].email,
        role: "user",
        action: "login",
        ipAddress: "198.51.100.77",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: daysAgo(4),
      },
    ]);
  }

  // 4. Gift cards (24 cards)
  const seededCards = [];
  for (const card of GIFT_CARDS) {
    const doc = await GiftCardModel.findOneAndUpdate(
      { slug: card.slug },
      { $set: { ...card, currency: "USD", active: true } },
      { upsert: true, returnDocument: "after" }
    );
    seededCards.push(doc);
  }

  // 5. Test Vouchers (5 vouchers)
  const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const vouchers = [
    {
      code: "GGC-100-TEST",
      pin: "1234",
      type: "global" as const,
      initialAmount: 100,
      remainingBalance: 100,
      currency: "USD" as const,
      status: "active" as const,
      expiresAt,
    },
    {
      code: "SGK-50-TEST",
      pin: null,
      type: "super" as const,
      initialAmount: 50,
      remainingBalance: 50,
      currency: "USD" as const,
      status: "active" as const,
      expiresAt,
    },
    {
      code: "POR-75-TEST",
      pin: null,
      type: "super" as const,
      initialAmount: 75,
      remainingBalance: 75,
      currency: "USD" as const,
      status: "active" as const,
      expiresAt,
    },
    {
      code: "GGC-25-PARTIAL",
      pin: "5678",
      type: "global" as const,
      initialAmount: 50,
      remainingBalance: 25,
      currency: "USD" as const,
      status: "partially_redeemed" as const,
      expiresAt,
    },
    {
      code: "GGC-200-VIP",
      pin: "9999",
      type: "global" as const,
      initialAmount: 200,
      remainingBalance: 200,
      currency: "USD" as const,
      status: "active" as const,
      expiresAt,
    },
  ];

  for (const v of vouchers) {
    await VoucherModel.findOneAndUpdate(
      { code: v.code },
      { $setOnInsert: v },
      { upsert: true, returnDocument: "after" }
    );
  }

  // 6. Seed sample orders if none exist
  const existingOrders = await OrderModel.countDocuments();
  if (existingOrders === 0 && seededCards.length >= 4) {
    await OrderModel.insertMany([
      {
        orderNumber: "GGC-ORD-202601",
        userId: seededUsers[0]._id,
        customerEmail: seededUsers[0].email,
        items: [
          {
            giftCardId: seededCards[2]._id,
            slug: seededCards[2].slug,
            name: seededCards[2].name,
            brand: seededCards[2].brand,
            amount: 50,
            quantity: 1,
            deliveryType: "email",
            recipientEmail: seededUsers[0].email,
            greetingMessage: "Happy Birthday! Enjoy your Apple credit.",
            greetingTheme: "birthday",
            issuedCode: "APPL-9821-XKQP-4410",
          },
        ],
        voucherCodesApplied: [],
        voucherDiscount: 0,
        totalAmount: 50,
        amountPaid: 50,
        currency: "USD",
        status: "completed",
        createdAt: daysAgo(2),
      },
      {
        orderNumber: "GGC-ORD-202602",
        userId: seededUsers[1]._id,
        customerEmail: seededUsers[1].email,
        items: [
          {
            giftCardId: seededCards[3]._id,
            slug: seededCards[3].slug,
            name: seededCards[3].name,
            brand: seededCards[3].brand,
            amount: 100,
            quantity: 1,
            deliveryType: "email",
            recipientEmail: "friend@example.com",
            greetingMessage: "Thank you for all your help this sprint!",
            greetingTheme: "thankyou",
            issuedCode: "AMZN-7741-MPQR-2026",
          },
        ],
        voucherCodesApplied: ["GGC-25-PARTIAL"],
        voucherDiscount: 25,
        totalAmount: 100,
        amountPaid: 75,
        currency: "USD",
        status: "completed",
        createdAt: daysAgo(1),
      },
    ]);
  }

  // 7. Seed a sample business inquiry if none exist
  const existingInquiries = await BusinessInquiryModel.countDocuments();
  if (existingInquiries === 0) {
    await BusinessInquiryModel.create({
      fullName: "Elena Rostova",
      company: "Northstar Labs",
      email: "elena@northstarlabs.example",
      phone: "+1-415-555-0192",
      estimatedVolume: "$25,000 - $100,000 / year",
      message: "Looking for quarterly employee recognition Super Gift Cards with custom company branding.",
      status: "new",
    });
  }

  console.log("Seed completed successfully:");
  console.log(`- Admin: admin@gogift.cash / admin@123`);
  console.log(`- Gift cards: ${await GiftCardModel.countDocuments()}`);
  console.log(`- Users: ${await UserModel.countDocuments()}`);
  console.log(`- Vouchers: ${await VoucherModel.countDocuments()}`);
  console.log(`- LoginLogs: ${await LoginLogModel.countDocuments()}`);

  await mongoose.disconnect();
}

const isMain = process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");
if (isMain) {
  runSeed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
