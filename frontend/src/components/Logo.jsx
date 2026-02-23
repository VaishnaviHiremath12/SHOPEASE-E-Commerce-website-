import React from 'react';

function Logo({ className = "w-8 h-8" }) {
  return (
    <svg
      className={`${className} transition-all duration-700`}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D8D2FE" /> {/* pastel-lavender */}
          <stop offset="100%" stopColor="#F8C8DC" /> {/* pastel-pink */}
        </linearGradient>
      </defs>

      {/* Shopping bag with a smile - representing "EASE" */}
      <path
        d="M12 20L10 54C10 56.2091 11.7909 58 14 58H50C52.2091 58 54 56.2091 54 54L52 20H12Z"
        stroke="url(#logoGradient)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="white"
        fillOpacity="0.4"
      />

      {/* Handles */}
      <path
        d="M20 20V16C20 11.5817 23.5817 8 28 8H36C40.4183 8 44 11.5817 44 16V20"
        stroke="url(#logoGradient)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Smile representing "ease" of shopping */}
      <path
        d="M24 36C24 36 27 42 32 42C37 42 40 36 40 36"
        stroke="#111827"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sparkle/star accent - top right */}
      <g className="animate-pulse">
        <path
          d="M48 12V8M48 8V4M48 8H52M48 8H44"
          stroke="#D8D2FE"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default Logo;