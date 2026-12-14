import React from 'react';

interface SkillSwapLogoProps {
  size?: number;
  className?: string;
}

export const SkillSwapLogo: React.FC<SkillSwapLogoProps> = ({
  size = 32,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Interlocking crimson-red and emerald-green peer-exchange arrows */}
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        className="fill-neutral-950 dark:fill-neutral-900 stroke-neutral-800"
        strokeWidth="1.2"
      />
      {/* Top Crimson Exchange Arc */}
      <path
        d="M11 16.5C11 12.91 13.91 10 17.5 10H26.5L23.2 6.8"
        stroke="#EF4444"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.5 10L23.2 13.2"
        stroke="#EF4444"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom Emerald Exchange Arc */}
      <path
        d="M29 23.5C29 27.09 26.09 30 22.5 30H13.5L16.8 33.2"
        stroke="#10B981"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 30L16.8 26.8"
        stroke="#10B981"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center Time Node */}
      <circle cx="20" cy="20" r="3" fill="#FFFFFF" />
      <circle cx="20" cy="20" r="1.4" fill="#DC2626" />
    </svg>
  );
};
