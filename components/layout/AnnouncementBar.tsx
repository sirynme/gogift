import React from "react";
import { Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-rose-600 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium sm:text-sm">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
        <p className="truncate">
          Always quick delivery • Free greeting card • Global brands
        </p>
      </div>
    </div>
  );
}
