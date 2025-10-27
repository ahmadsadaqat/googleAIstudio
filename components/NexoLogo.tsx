import React from 'react';

export const NexoLogo = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 44 50"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="NEXO 4 HR Logo"
    role="img"
  >
    <title>NEXO 4 HR Logo</title>
    <defs>
      <linearGradient id="nexo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#4A7C85' }} /> {/* nexo-teal */}
        <stop offset="100%" style={{ stopColor: '#63A3AB' }} /> {/* nexo-teal-light */}
      </linearGradient>
    </defs>
    <g fill="url(#nexo-gradient)">
      {/* Bar 1 */}
      <path d="M0 20 L8 25 L8 50 L0 50 Z" />
      {/* Bar 2 */}
      <path d="M12 0 L20 5 L20 50 L12 50 Z" />
      {/* Bar 3 */}
      <path d="M24 10 L32 15 L32 50 L24 50 Z" />
      {/* Bar 4 */}
      <path d="M36 25 L44 30 L44 50 L36 50 Z" />
    </g>
  </svg>
);