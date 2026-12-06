"use client";

import React, { useCallback, useEffect, useState } from "react";
import { History, LogOut, Search, ShieldAlert, ShieldCheck, X } from "lucide-react";

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  currency: string;
  isLoggedIn: boolean;
  lastLoginAt: string | null;
  lastLogoutAt: string | null;
  loginCount: number;
  lastLoginIp: string;
  lastUserAgent: string;
}

interface UserLogRow {
  id: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export function AdminUsersClient({ initialUsers }: { initialUsers: AdminUserRow[] }) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [q, setQ] = useState("");
  const [loggedInFilter, setLoggedInFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [historyUser, setHistoryUser] = useState<AdminUserRow | null>(null);
  const [historyLogs, setHistoryLogs] = useState<UserLogRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (loggedInFilter !== "all") params.set("isLoggedIn", loggedInFilter);
      if (roleFilter !== "all") params.set("role", roleFilter);
      const res = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { users: AdminUserRow[] };
        setUsers(data.users);
      }
    } finally {
      setLoading(false);
    }
  }, [q, loggedInFilter, roleFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchUsers();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleToggleStatus = async (user: AdminUserRow) => {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchUsers();
    }
  };

  const handleForceLogout = async (user: AdminUserRow) => {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ forceLogout: true }),
    });
    if (res.ok) {
      await fetchUsers();
    }
  };

  const openHistory = async (user: AdminUserRow) => {
    setHistoryUser(user);
    setHistoryLoading(true);
    setHistoryLogs([]);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/logs`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { logs: UserLogRow[] };
        setHistoryLogs(data.logs);
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Registered &amp; Logged-In Users
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor active sessions, sign-in counts, IP addresses, and per-user authentication logs.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="relative">
          <label htmlFor="admin-users-search" className="sr-only">
            Search users
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="admin-users-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, or IP..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="admin-users-session-filter" className="sr-only">
            Filter by session state
          </label>
          <select
            id="admin-users-session-filter"
            value={loggedInFilter}
            onChange={(e) => setLoggedInFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
          >
            <option value="all">All Session States</option>
            <option value="true">Currently Logged In</option>
            <option value="false">Offline</option>
          </select>
        </div>

        <div>
          <label htmlFor="admin-users-role-filter" className="sr-only">
            Filter by role
          </label>
          <select
            id="admin-users-role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
          >
            <option value="all">All Roles</option>
            <option value="user">Customers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3.5 py-3">User</th>
                <th className="px-3 py-3">Session</th>
                <th className="px-3 py-3">Role / Status</th>
                <th className="px-3 py-3">Logins</th>
                <th className="px-3 py-3">Last Login &amp; IP</th>
                <th className="px-3.5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-3.5 py-3.5">
                    <p className="font-bold text-slate-900">{u.fullName}</p>
                    <p className="text-xs text-slate-600">{u.email}</p>
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    {u.isLoggedIn ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                        Logged In
                      </span>
                    ) : (
                      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        Offline
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="capitalize text-xs font-semibold text-slate-700">
                        {u.role}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold capitalize ${
                          u.status === "active"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-mono font-bold text-slate-900">{u.loginCount}</td>
                  <td className="px-3 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                    <p>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}</p>
                    <p className="font-mono text-[11px] text-slate-500">{u.lastLoginIp || "—"}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openHistory(u)}
                        aria-label={`View login history for ${u.email}`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>History</span>
                      </button>
                      {u.isLoggedIn && (
                        <button
                          type="button"
                          onClick={() => handleForceLogout(u)}
                          aria-label={`Force logout ${u.email}`}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Force Out</span>
                        </button>
                      )}
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          aria-label={`${u.status === "active" ? "Suspend" : "Activate"} ${u.email}`}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl px-2.5 text-xs font-semibold ${
                            u.status === "active"
                              ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {u.status === "active" ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5" />
                              <span>Suspend</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    No users match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Login History Modal */}
      {historyUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Login history for ${historyUser.email}`}
        >
          <button
            type="button"
            aria-label="Close history modal"
            onClick={() => setHistoryUser(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <div className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Login History — {historyUser.fullName}
                </h2>
                <p className="text-xs text-slate-600">{historyUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryUser(null)}
                aria-label="Close modal"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {historyLoading ? (
                <p className="text-sm text-slate-500">Loading history...</p>
              ) : historyLogs.length === 0 ? (
                <p className="text-sm text-slate-500">No login events recorded for this user.</p>
              ) : (
                <ul className="space-y-3">
                  {historyLogs.map((log) => (
                    <li
                      key={log.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 font-bold ${
                            log.action === "login"
                              ? "bg-emerald-100 text-emerald-800"
                              : log.action === "logout"
                                ? "bg-slate-200 text-slate-700"
                                : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {log.action}
                        </span>
                        <span className="text-slate-600">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="font-mono text-slate-700">IP: {log.ipAddress}</p>
                      <p className="truncate text-slate-500">{log.userAgent}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
