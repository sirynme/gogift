"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";

export interface AdminLogRow {
  id: string;
  email: string;
  role: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export function AdminLogsClient({ initialLogs }: { initialLogs: AdminLogRow[] }) {
  const [logs, setLogs] = useState<AdminLogRow[]>(initialLogs);
  const [q, setQ] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (actionFilter !== "all") params.set("action", actionFilter);
      const res = await fetch(`/api/admin/logs?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { logs: AdminLogRow[] };
        setLogs(data.logs);
      }
    } finally {
      setLoading(false);
    }
  }, [q, actionFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchLogs();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Authentication Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time stream of every login, logout, and failed login attempt across GoGift.cash.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchLogs()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
        <div className="relative">
          <label htmlFor="admin-logs-search" className="sr-only">
            Search logs by email or IP
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="admin-logs-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search email or IP address..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="admin-logs-action" className="sr-only">
            Filter by event action
          </label>
          <select
            id="admin-logs-action"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
          >
            <option value="all">All Events</option>
            <option value="login">Successful Login</option>
            <option value="logout">Logout</option>
            <option value="failed_login">Failed Login</option>
          </select>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">User Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{log.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        log.action === "login"
                          ? "bg-emerald-100 text-emerald-800"
                          : log.action === "logout"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">{log.role}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{log.ipAddress}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-500">
                    {log.userAgent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
