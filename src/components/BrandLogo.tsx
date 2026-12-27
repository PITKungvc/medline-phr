import React from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * MedLine Brand Emblem (Concept B: Clinical Heart + Medical Cross + Fountain Pen)
 */
export function BrandLogo({ size = 34, className = "" }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Warm clinical heart */}
      <path
        d="M30 53.5C29.1 53.5 28.2 53.1 27.5 52.5C15.4 42.3 8 34.4 8 23.8C8 15.8 14.2 10 21.8 10C25.8 10 29.4 11.9 31.6 14.9C33.8 11.9 37.4 10 41.4 10C49 10 55.2 15.8 55.2 23.8C55.2 34.4 47.8 42.3 35.7 52.5C35 53.1 34.1 53.5 33.2 53.5H30Z"
        fill="#0F766E"
      />

      {/* Centered negative-space medical cross */}
      <rect x="28.2" y="21" width="6.8" height="19.6" rx="1.2" fill="#F7F6F2" />
      <rect x="21.8" y="27.4" width="19.6" height="6.8" rx="1.2" fill="#F7F6F2" />

      {/* Cutout halo separating pen from heart */}
      <path
        d="M34.6 53.2L37.4 43.2L53.8 26.8C55.1 25.5 57.2 25.5 58.5 26.8L59.4 27.7C60.7 29 60.7 31.1 59.4 32.4L43 48.8L34.6 53.2Z"
        fill="#F7F6F2"
        stroke="#F7F6F2"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Deep charcoal angled fountain pen */}
      <path
        d="M42.8 46.8L54.2 35.4L50.4 31.6L39 43L42.8 46.8Z"
        fill="#1A1D1E"
      />
      <path
        d="M55.4 34.2L58.4 31.2C59.3 30.3 59.3 28.9 58.4 28L57.8 27.4C56.9 26.5 55.5 26.5 54.6 27.4L51.6 30.4L55.4 34.2Z"
        fill="#1A1D1E"
      />
      {/* Pen clip */}
      <path
        d="M57.6 33.2L52.8 38"
        stroke="#1A1D1E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Fountain nib */}
      <path
        d="M38.2 44.2L35.2 52.6L43.6 49.6L38.2 44.2Z"
        fill="#1A1D1E"
      />
      <circle cx="38.8" cy="49" r="1.1" fill="#F7F6F2" />
    </svg>
  );
}
