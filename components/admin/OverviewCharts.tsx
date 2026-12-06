"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartPoint {
  date: string;
  label: string;
  logins: number;
  failedLogins: number;
  orders: number;
  revenue: number;
}

export default function OverviewCharts({ data }: { data: ChartPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="loginGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E11D48" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#E11D48" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748B" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #E2E8F0",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="logins"
            name="Successful Logins"
            stroke="#4F46E5"
            strokeWidth={2}
            fill="url(#loginGrad)"
          />
          <Area
            type="monotone"
            dataKey="orders"
            name="Orders Placed"
            stroke="#E11D48"
            strokeWidth={2}
            fill="url(#orderGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
