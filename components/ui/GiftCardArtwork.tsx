import React from "react";

export function GiftCardArtwork({
  name,
  logoText,
  accentColor,
  badge,
  compact = false,
}: {
  name: string;
  logoText: string;
  accentColor: string;
  badge?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl text-white shadow-sm ${
        compact ? "aspect-[16/10] p-4" : "aspect-[16/10] p-5"
      }`}
      style={{
        background: `linear-gradient(135deg, ${accentColor} 0%, #0F172A 135%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-6 h-24 w-24 rounded-full bg-white/10"
      />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-xs">
            GoGift.cash
          </span>
          {badge ? (
            <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-slate-900">
              {badge}
            </span>
          ) : null}
        </div>

        <div className="my-auto">
          <p className="font-display text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-xs">
            {logoText}
          </p>
        </div>

        <div className="flex items-end justify-between gap-2 text-xs text-white/90">
          <span className="truncate font-medium">{name}</span>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest opacity-80">
            Digital
          </span>
        </div>
      </div>
    </div>
  );
}
