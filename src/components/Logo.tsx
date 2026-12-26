'use client';

import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'horizontal' | 'stacked';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'horizontal',
}) => {
  if (variant === 'horizontal') {
    const imgSize =
      size === 'sm'
        ? 'w-9 h-9'
        : size === 'lg'
        ? 'w-12 h-12'
        : 'w-10 h-10 sm:w-11 sm:h-11';

    return (
      <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
        {/* Official Kedai Nyamleng Emblem */}
        <div
          className={`relative ${imgSize} rounded-xl bg-white border border-parchment-border shadow-xs ring-1 ring-black/[0.03] shrink-0 overflow-hidden flex items-center justify-center p-0.5 transition-transform duration-200 group-hover:scale-[1.03]`}
        >
          <img
            src="/images/kedai-nyamleng-logo.png"
            alt="Logo Kedai Nyamleng"
            className="w-full h-full object-contain rounded-[10px]"
          />
        </div>

        {/* Clean Typographic Lockup */}
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1">
            <span className="font-heading font-extrabold text-sm sm:text-[16px] tracking-tight text-forest-600">
              Kedai
            </span>
            <span className="font-heading font-extrabold text-sm sm:text-[16px] tracking-tight text-brand-500">
              Nyamleng
            </span>
          </div>
          <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.14em] uppercase text-ink-muted mt-0.5">
            EST. 2026 &middot; MALANG
          </span>
        </div>
      </div>
    );
  }

  const boxSizes = {
    sm: 'w-20 h-20',
    md: 'w-28 h-28',
    lg: 'w-36 h-36',
  };

  return (
    <div className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}>
      <div
        className={`${boxSizes[size]} rounded-2xl bg-white border border-parchment-border shadow-ambient p-1.5 overflow-hidden flex items-center justify-center`}
      >
        <img
          src="/images/kedai-nyamleng-logo.png"
          alt="Logo Resmi Kedai Nyamleng"
          className="w-full h-full object-contain rounded-xl"
        />
      </div>
    </div>
  );
};
