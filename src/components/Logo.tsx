import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

export default function Logo({ size = 40, className = "" }: LogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Abstract Wave Gradient */}
      <defs>
        <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fe893c" />
          <stop offset="100%" stopColor="#964300" />
        </linearGradient>
      </defs>

      {/* Stylized "T" / Wave Shape */}
      <path 
        d="M20 20C40 20 50 35 50 50C50 65 60 80 80 80" 
        stroke="url(#logo-grad)" 
        strokeWidth="12" 
        strokeLinecap="round"
      />
      <path 
        d="M35 50C50 50 60 65 60 80" 
        stroke="#fe893c" 
        strokeWidth="8" 
        strokeLinecap="round"
        opacity="0.6"
      />
      <path 
        d="M15 50C30 50 40 65 40 80" 
        stroke="#964300" 
        strokeWidth="8" 
        strokeLinecap="round"
        opacity="0.4"
      />
      
      {/* Top Bar of "T" / Crest of Wave */}
      <path 
        d="M15 25C30 15 70 15 85 25" 
        stroke="url(#logo-grad)" 
        strokeWidth="10" 
        strokeLinecap="round"
      />
    </svg>
  );
}
