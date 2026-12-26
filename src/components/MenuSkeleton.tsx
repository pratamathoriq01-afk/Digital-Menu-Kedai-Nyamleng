'use client';

import React from 'react';

export const MenuSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in" aria-label="Memuat daftar menu">
      {/* Section Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-44 rounded-lg skeleton-shimmer" />
          <div className="h-3 w-64 rounded-md skeleton-shimmer" />
        </div>
        <div className="h-6 w-20 rounded-full skeleton-shimmer" />
      </div>

      {/* Menu Cards Grid Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-parchment-border overflow-hidden shadow-soft-card"
          >
            <div className="w-full aspect-[4/3] skeleton-shimmer" />
            <div className="p-3 sm:p-4 space-y-2.5">
              <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
              <div className="space-y-1.5">
                <div className="h-3 w-full rounded skeleton-shimmer" />
                <div className="h-3 w-2/3 rounded skeleton-shimmer" />
              </div>
              <div className="pt-2.5 mt-2 border-t border-parchment-border/70 flex items-center justify-between">
                <div className="h-4 w-20 rounded-md skeleton-shimmer" />
                <div className="h-8 w-20 rounded-xl skeleton-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
