import React from "react";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = "md", className = "" }) => {
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const sizes = {
    sm: "w-8 h-8 text-xs font-bold",
    md: "w-10 h-10 text-sm font-bold",
    lg: "w-14 h-14 text-base font-bold",
  };

  const baseStyles = "relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 shadow-xs";
  const fallbackStyles = "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 border border-blue-200 dark:border-blue-900";

  if (src) {
    return (
      <div className={`${baseStyles} ${sizes[size]} bg-slate-100 dark:bg-slate-800 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`${baseStyles} ${sizes[size]} ${fallbackStyles} ${className}`}>
      {getInitials(name)}
    </div>
  );
};
