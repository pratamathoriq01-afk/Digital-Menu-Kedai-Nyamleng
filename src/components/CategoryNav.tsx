'use client';

import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Drumstick,
  Fish,
  Coffee,
  UtensilsCrossed,
  Cookie,
  Package,
  IceCream,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { getCategorySortRank } from '@/services/supabaseMenuService';

const SLUG_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  'paket-hemat': Package,
  'ayam-nyamleng': Drumstick,
  'ikan-nyamleng': Fish,
  'menu-tahu-tempe': UtensilsCrossed,
  alacarte: UtensilsCrossed,
  snack: Cookie,
  minuman: Coffee,
  dessert: IceCream,
  makanan: UtensilsCrossed,
  promo: Sparkles,
};

interface CategoryNavProps {
  activeScrollSlug?: string | null;
  onJumpToCategory?: (slug: string) => void;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  activeScrollSlug,
  onJumpToCategory,
}) => {
  const { menuItems, selectedCategory, setSelectedCategory, searchQuery } = useCartStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isStuck, setIsStuck] = useState(false);

  // Derive clean, deduplicated categories (pure Lucide icons — zero OS emojis)
  const dynamicCategories = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        rawName: string;
        rank: number;
        Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
      }
    >();

    for (const item of menuItems) {
      const slug = item.categoryId;
      const rawName = (item.categoryName || slug).replace(/^[\p{Emoji}\s]+/u, '').trim() || slug;

      if (!map.has(slug)) {
        const rank = getCategorySortRank(rawName);
        const Icon = SLUG_ICON_MAP[slug] || UtensilsCrossed;
        map.set(slug, { id: slug, rawName, rank, Icon });
      }
    }

    const cats = Array.from(map.values());
    cats.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.rawName.localeCompare(b.rawName);
    });
    return cats;
  }, [menuItems]);

  const checkScrollBounds = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    checkScrollBounds();
    window.addEventListener('resize', checkScrollBounds);
    return () => window.removeEventListener('resize', checkScrollBounds);
  }, [dynamicCategories, checkScrollBounds]);

  // Subtle elevated shadow when sticky bar docks under navbar
  useEffect(() => {
    const onScroll = () => {
      setIsStuck(window.scrollY > 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const highlightedId =
    selectedCategory === 'all' && !searchQuery && activeScrollSlug
      ? activeScrollSlug
      : selectedCategory;

  // Auto-slide horizontal category bar to keep active category smoothly centered!
  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeBtn = tabRefs.current[highlightedId];
    if (!container || !activeBtn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const currentScroll = container.scrollLeft;
    const btnOffsetLeft = btnRect.left - containerRect.left + currentScroll;
    const targetScrollLeft = btnOffsetLeft - containerRect.width / 2 + btnRect.width / 2;

    container.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior: 'smooth',
    });

    const t = setTimeout(checkScrollBounds, 350);
    return () => clearTimeout(t);
  }, [highlightedId, checkScrollBounds]);

  const scrollByAmount = (delta: number) => {
    scrollContainerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const getCategoryCount = (catId: string) => {
    if (catId === 'all') return menuItems.length;
    return menuItems.filter((item) => item.categoryId === catId).length;
  };

  const handleCategoryClick = (catId: string) => {
    if (onJumpToCategory) {
      onJumpToCategory(catId);
      return;
    }
    setSelectedCategory(catId);
  };

  if (menuItems.length === 0) return null;

  return (
    <nav
      aria-label="Kategori Menu"
      className={`sticky top-14 sm:top-16 z-30 mt-3.5 sm:mt-5 w-full bg-surface-canvas/95 backdrop-blur-xl border-b border-parchment-border/90 transition-shadow duration-200 ${
        isStuck ? 'shadow-ambient' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-4 md:px-6 relative">
        {/* Left Fade + Desktop Scroll Arrow */}
        {canScrollLeft && (
          <>
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-surface-canvas via-surface-canvas/85 to-transparent z-10" />
            <button
              type="button"
              onClick={() => scrollByAmount(-240)}
              aria-label="Geser kategori ke kiri"
              className="hidden md:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border border-parchment-border shadow-soft-card text-ink-primary hover:bg-surface-muted transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Scrollable Pill Track */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScrollBounds}
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2.5 sm:py-3 scroll-smooth"
        >
          {/* Semua Menu Chip */}
          <button
            ref={(el) => {
              tabRefs.current['all'] = el;
            }}
            type="button"
            onClick={() => handleCategoryClick('all')}
            className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              highlightedId === 'all'
                ? 'text-white'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-muted'
            }`}
          >
            {highlightedId === 'all' && (
              <motion.span
                layoutId="activeCategoryTab"
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                className="absolute inset-0 bg-ink-primary rounded-xl shadow-xs -z-10"
              />
            )}
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Semua Menu</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                highlightedId === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-surface-subtle text-ink-secondary'
              }`}
            >
              {getCategoryCount('all')}
            </span>
          </button>

          {/* Dynamic Categories */}
          {dynamicCategories.map((cat) => {
            const count = getCategoryCount(cat.id);
            if (count === 0) return null;
            const isActive = highlightedId === cat.id;
            const Icon = cat.Icon;

            return (
              <button
                key={cat.id}
                ref={(el) => {
                  tabRefs.current[cat.id] = el;
                }}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'text-white'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-muted'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCategoryTab"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 bg-ink-primary rounded-xl shadow-xs -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>{cat.rawName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-subtle text-ink-secondary'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Fade + Desktop Scroll Arrow */}
        {canScrollRight && (
          <>
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-surface-canvas via-surface-canvas/85 to-transparent z-10" />
            <button
              type="button"
              onClick={() => scrollByAmount(240)}
              aria-label="Geser kategori ke kanan"
              className="hidden md:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border border-parchment-border shadow-soft-card text-ink-primary hover:bg-surface-muted transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </nav>
  );
};
