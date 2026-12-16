import React from "react";

interface RiyaliLogoProps {
  className?: string;
}

export function RiyaliLogo({ className = "w-10 h-10" }: RiyaliLogoProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ring-2 ring-[var(--brand-primary)]/30 dark:ring-white/20 shadow-sm shrink-0 ${className}`}
    >
      <img
        src="/riyali-logo.jpg"
        alt="شعار ريالي (RIYALI)"
        className="w-full h-full object-cover"
      />
    </div>
  );
}
