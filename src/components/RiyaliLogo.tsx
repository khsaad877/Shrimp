import React from "react";

interface RiyaliLogoProps {
  className?: string;
}

export function RiyaliLogo({ className = "w-10 h-10" }: RiyaliLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="شعار ريالي"
    >
      <defs>
        <linearGradient
          id="riyaliLogoGrad"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--brand-secondary)" />
          <stop offset="55%" stopColor="var(--brand-primary)" />
          <stop offset="100%" stopColor="var(--brand-accent)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#riyaliLogoGrad)" />
      {/* Geometric wallet frame */}
      <rect
        x="11"
        y="17"
        width="42"
        height="30"
        rx="7"
        stroke="white"
        strokeOpacity="0.92"
        strokeWidth="2.75"
        fill="white"
        fillOpacity="0.1"
      />
      {/* Wallet clasp */}
      <path
        d="M41 27.5H53V36.5H41C38.5147 36.5 36.5 34.4853 36.5 32C36.5 29.5147 38.5147 27.5 41 27.5Z"
        fill="white"
      />
      <circle cx="41.5" cy="32" r="2.2" fill="var(--brand-primary)" />
      {/* Stylized R / Riyal coin motif */}
      <path
        d="M21 25.5V38.5M21 32H28C29.933 32 31.5 30.433 31.5 28.5C31.5 26.567 29.933 25.5 28 25.5H21Z"
        stroke="white"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 32L31.5 38.5"
        stroke="white"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
