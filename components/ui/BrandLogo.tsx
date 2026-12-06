import React from "react";

export function BrandLogo({
  className = "",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-8 w-8 shrink-0 sm:h-9 sm:w-9"
      >
        <defs>
          <linearGradient id="gogiftGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#gogiftGrad)" />
        {/* Gift box ribbon & cash spark motif */}
        <path
          d="M10 15.5H26V25.5C26 26.6046 25.1046 27.5 24 27.5H12C10.8954 27.5 10 26.6046 10 25.5V15.5Z"
          fill="white"
          fillOpacity="0.95"
        />
        <rect x="8.5" y="12.5" width="19" height="4" rx="1.5" fill="white" />
        <rect x="16.5" y="12.5" width="3" height="15" fill="#4F46E5" fillOpacity="0.88" />
        <path
          d="M18 12.5C15.5 12.5 13 10.7 13 8.8C13 7.5 14 6.5 15.3 6.5C16.8 6.5 17.7 8.4 18 12.5Z"
          fill="#FDE047"
        />
        <path
          d="M18 12.5C20.5 12.5 23 10.7 23 8.8C23 7.5 22 6.5 20.7 6.5C19.2 6.5 18.3 8.4 18 12.5Z"
          fill="#FDE047"
        />
        <circle cx="28.5" cy="7.5" r="2" fill="#FDE047" />
      </svg>
      <span className="flex items-baseline gap-0.5 font-display text-base font-extrabold tracking-tight sm:text-xl">
        <span className={inverted ? "text-white" : "text-slate-900"}>GoGift</span>
        <span className={inverted ? "text-amber-300" : "text-rose-600"}>.cash</span>
      </span>
    </span>
  );
}
