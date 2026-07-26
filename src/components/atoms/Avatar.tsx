import React from "react";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = "md", className = "" }) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-base",
  };

  const baseStyles = "relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0";
  const fallbackStyles = "bg-blue-100 text-blue-700 font-bold dark:bg-blue-900/50 dark:text-blue-300";

  if (src) {
    return (
      <div className={`${baseStyles} ${sizes[size]} bg-gray-100 ${className}`}>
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
