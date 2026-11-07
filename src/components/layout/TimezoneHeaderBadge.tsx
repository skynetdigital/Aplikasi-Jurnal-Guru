"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { getClientTimezoneLabel } from "@/lib/date-utils";

export function TimezoneHeaderBadge() {
  const [timeString, setTimeString] = useState<string>("");
  const [tzLabel, setTzLabel] = useState<string>("WIB");

  useEffect(() => {
    const label = getClientTimezoneLabel();
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setTimeString(formatted);
      setTzLabel(label);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!timeString) return null;

  return (
    <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 bg-blue-50/80 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-900/50 text-blue-900 dark:text-blue-200 rounded-full text-xs font-semibold shadow-xs animate-in fade-in select-none">
      <Clock size={14} className="text-blue-600 dark:text-blue-400" />
      <span>{timeString}</span>
      <span className="px-2 py-0.5 bg-blue-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
        {tzLabel}
      </span>
    </div>
  );
}
