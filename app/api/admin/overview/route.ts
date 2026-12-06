import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { UserModel } from "@/models/User";
import { LoginLogModel } from "@/models/LoginLog";
import { OrderModel } from "@/models/Order";
import { VoucherModel } from "@/models/Voucher";
import { BusinessInquiryModel } from "@/models/BusinessInquiry";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  await connectDB();

  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    loggedInUsers,
    loginsLast24h,
    totalOrders,
    revenueAgg,
    activeVouchers,
    pendingInquiries,
    recentLogs,
    loginAgg,
    orderAgg,
  ] = await Promise.all([
    UserModel.countDocuments(),
    UserModel.countDocuments({ isLoggedIn: true }),
    LoginLogModel.countDocuments({ action: "login", createdAt: { $gte: last24h } }),
    OrderModel.countDocuments(),
    OrderModel.aggregate<{ totalRevenue: number }>([
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]),
    VoucherModel.countDocuments({ status: { $in: ["active", "partially_redeemed"] } }),
    BusinessInquiryModel.countDocuments({ status: "new" }),
    LoginLogModel.find().sort({ createdAt: -1 }).limit(10).lean(),
    LoginLogModel.aggregate<{ _id: string; logins: number; failed: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          logins: { $sum: { $cond: [{ $eq: ["$action", "login"] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ["$action", "failed_login"] }, 1, 0] } },
        },
      },
    ]),
    OrderModel.aggregate<{ _id: string; orders: number; revenue: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: "$totalAmount" },
        },
      },
    ]),
  ]);

  const loginMap = new Map(loginAgg.map((d) => [d._id, d]));
  const orderMap = new Map(orderAgg.map((d) => [d._id, d]));

  const chartSeries: {
    date: string;
    label: string;
    logins: number;
    failedLogins: number;
    orders: number;
    revenue: number;
  }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const l = loginMap.get(key);
    const o = orderMap.get(key);
    chartSeries.push({
      date: key,
      label,
      logins: l?.logins ?? 0,
      failedLogins: l?.failed ?? 0,
      orders: o?.orders ?? 0,
      revenue: Math.round((o?.revenue ?? 0) * 100) / 100,
    });
  }

  return NextResponse.json({
    kpis: {
      totalUsers,
      loggedInUsers,
      loginsLast24h,
      totalOrders,
      totalRevenue: Math.round((revenueAgg[0]?.totalRevenue ?? 0) * 100) / 100,
      activeVouchers,
      pendingInquiries,
    },
    chartSeries,
    recentLogs: recentLogs.map((log) => ({
      id: log._id.toString(),
      userId: log.userId ? log.userId.toString() : null,
      email: log.email,
      role: log.role,
      action: log.action,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: new Date(log.createdAt).toISOString(),
    })),
  });
}
