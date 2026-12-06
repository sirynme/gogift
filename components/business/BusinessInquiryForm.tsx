"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const VOLUME_OPTIONS = [
  "Under $10,000 / year",
  "$10,000 - $25,000 / year",
  "$25,000 - $100,000 / year",
  "$100,000+ / year",
];

export function BusinessInquiryForm() {
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [estimatedVolume, setEstimatedVolume] = useState(VOLUME_OPTIONS[1]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/business-inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName,
          company,
          email,
          phone,
          estimatedVolume,
          message,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Please check all required fields.");
        return;
      }

      setSubmitted(true);
      setFullName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setErrorMsg("Network error while sending inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8 text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-display text-xl font-bold text-slate-900">
          Inquiry Received!
        </h3>
        <p className="text-sm text-slate-700">
          Thank you for reaching out to GoGift.cash for Business. Our corporate gifting team at{" "}
          <strong>business@gogift.cash</strong> will reply within 1 business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-bold text-white"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-4"
    >
      <h2 className="font-display text-xl font-bold text-slate-900">
        Request a Corporate Gifting Demo
      </h2>
      <p className="text-sm text-slate-600">
        Speak directly with our team at <strong>business@gogift.cash</strong> for bulk pricing and
        API keys.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="biz-fullname" className="block text-xs font-bold text-slate-700">
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="biz-fullname"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Morgan"
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="biz-company" className="block text-xs font-bold text-slate-700">
            Company Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="biz-company"
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="biz-email" className="block text-xs font-bold text-slate-700">
            Work Email <span className="text-rose-600">*</span>
          </label>
          <input
            id="biz-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="biz-phone" className="block text-xs font-bold text-slate-700">
            Phone (optional)
          </label>
          <input
            id="biz-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 555 0199"
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="biz-volume" className="block text-xs font-bold text-slate-700">
          Estimated Annual Volume <span className="text-rose-600">*</span>
        </label>
        <select
          id="biz-volume"
          value={estimatedVolume}
          onChange={(e) => setEstimatedVolume(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900"
        >
          {VOLUME_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="biz-message" className="block text-xs font-bold text-slate-700">
          How will you use GoGift.cash? <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="biz-message"
          rows={4}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your employee rewards, customer incentives, or API integration goals..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Submitting..." : "Submit Corporate Inquiry"}</span>
      </button>
    </form>
  );
}
