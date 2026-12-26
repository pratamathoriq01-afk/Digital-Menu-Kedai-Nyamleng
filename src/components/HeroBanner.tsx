'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  TicketPercent,
  Star,
  Clock,
  MapPin,
  ArrowUpRight,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { MenuItem, STORE_LOCATION } from '@/types/pos';

interface HeroBannerProps {
  onOpenAiConcierge: () => void;
  onOpenVouchers: () => void;
  onSelectFeaturedMenu?: (item: MenuItem) => void;
}

const HD_HERO_ASSETS = [
  '/images/hero-nyamleng-hd.jpg',
  '/images/hero-tongkol-hd.jpg',
  '/images/hero-tahu-tempe-hd.jpg',
  '/images/hero-ayam-mantap-hd.jpg',
];

function getHdHeroImageForDish(dish: MenuItem | null): string {
  if (!dish) return '/images/hero-nyamleng-hd.jpg';
  const name = (dish.name || '').toLowerCase();
  const cat = (dish.categoryName || dish.categoryId || '').toLowerCase();

  if (name.includes('tongkol') || name.includes('ikan') || cat.includes('ikan')) {
    return '/images/hero-tongkol-hd.jpg';
  }
  if (name.includes('tahu') || name.includes('tempe') || cat.includes('tahu')) {
    return '/images/hero-tahu-tempe-hd.jpg';
  }
  if (name.includes('mantap') || (name.includes('ayam') && !name.includes('paket'))) {
    return '/images/hero-ayam-mantap-hd.jpg';
  }
  return '/images/hero-nyamleng-hd.jpg';
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onOpenAiConcierge,
  onOpenVouchers,
  onSelectFeaturedMenu,
}) => {
  const { menuItems, storeSettings, isStoreOpen, availableVouchers } = useCartStore();
  const [isMounted, setIsMounted] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Preload all 4 HD hero studio photos so switching is 0ms instant with zero flicker
    HD_HERO_ASSETS.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);

  // Dynamically pull real Kedai Nyamleng signature dishes from live Supabase DB
  const featuredDishes = useMemo(() => {
    const withPhotos = menuItems.filter(
      (item) => item.isAvailable !== false && item.image && item.image.length > 20
    );
    if (withPhotos.length === 0) return [];

    const nonDrinks = withPhotos.filter(
      (m) =>
        m.categoryId !== 'minuman' &&
        !(m.categoryName || '').toLowerCase().includes('minum')
    );
    const pool = nonDrinks.length > 0 ? nonDrinks : withPhotos;
    return pool.slice(0, 4);
  }, [menuItems]);

  // Smooth auto-rotation every 4.5s (only pauses when directly hovering the right spotlight card)
  useEffect(() => {
    if (featuredDishes.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % featuredDishes.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [featuredDishes.length, isPaused]);

  const safeIndex = featuredDishes.length > 0 ? activeSlideIndex % featuredDishes.length : 0;
  const activeDish = featuredDishes[safeIndex] || null;
  const activeHdHeroImg = getHdHeroImageForDish(activeDish);

  const handlePrevSlide = () => {
    if (featuredDishes.length <= 1) return;
    setActiveSlideIndex((prev) => (prev - 1 + featuredDishes.length) % featuredDishes.length);
  };

  const handleNextSlide = () => {
    if (featuredDishes.length <= 1) return;
    setActiveSlideIndex((prev) => (prev + 1) % featuredDishes.length);
  };

  const open = isMounted ? isStoreOpen() : true;
  const activeVoucherCount = availableVouchers.filter((v) => v.isActive).length;

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#181412] text-white shadow-ambient-lg border border-black/10"
    >
      {/* Synchronized Ultra-Crisp HD Studio Hero Background */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.img
            key={activeHdHeroImg}
            src={activeHdHeroImg}
            alt={activeDish?.name || 'Hidangan khas Nusantara Kedai Nyamleng'}
            initial={{ opacity: 0, scale: 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover object-[72%_center] sm:object-[62%_center]"
            fetchPriority="high"
          />
        </AnimatePresence>

        {/* Balanced Editorial Gradient: razor-sharp headline contrast on left, full HD dish clarity on center-right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#140F0C]/95 via-[#140F0C]/76 via-[46%] to-[#140F0C]/14" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140F0C]/88 via-[#140F0C]/25 to-transparent sm:hidden" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 p-4 sm:px-8 sm:py-7 lg:px-9 lg:py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
        <div className="max-w-lg space-y-3 sm:space-y-3.5">
          {/* Official Brand Emblem + Status Overline */}
          <div className="flex flex-wrap items-center gap-2 text-[10.5px] sm:text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full bg-white/95 text-ink-primary shadow-xs">
              <img
                src="/images/kedai-nyamleng-logo.png"
                alt="Kedai Nyamleng"
                className="w-5 h-5 rounded-full object-contain bg-white"
              />
              <span className="font-heading font-extrabold text-[11px]">
                <span className="text-forest-600">Kedai</span>{' '}
                <span className="text-brand-600">Nyamleng</span>
              </span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border backdrop-blur-md ${
                open
                  ? 'bg-forest-500/25 text-emerald-200 border-emerald-400/30'
                  : 'bg-rose-500/25 text-rose-200 border-rose-400/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  open ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              {open
                ? `Buka · ${storeSettings?.openTime || '08:00'}–${
                    storeSettings?.closeTime || '22:00'
                  } WIB`
                : `Tutup · Buka ${storeSettings?.openTime || '08:00'} WIB`}
            </span>

            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/90 border border-white/15 backdrop-blur-md">
              <MapPin className="w-3 h-3 text-brand-300" />
              {STORE_LOCATION}
            </span>
          </div>

          {/* Editorial Headline */}
          <div className="space-y-1.5">
            <h1 className="font-heading font-extrabold text-xl sm:text-3xl lg:text-[34px] leading-[1.14] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
              Cita Rasa Nyamleng,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F6B089] via-[#F9ECCB] to-[#F6B089]">
                Pesan Tanpa Antre.
              </span>
            </h1>
            <p className="text-xs sm:text-[13.5px] text-white/85 leading-relaxed max-w-md drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
              Dimasak fresh langsung dari dapur Kedai Nyamleng. Atur level sambal, pilih
              minuman paket, dan bayar instan dengan QRIS dinamis.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={onOpenAiConcierge}
              className="group flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3.5 sm:px-5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs sm:text-[13px] shadow-md shadow-brand-900/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-gold-100 shrink-0" />
              <span className="truncate">Tanya Asisten AI</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform hidden sm:inline" />
            </button>

            <button
              type="button"
              onClick={onOpenVouchers}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-3.5 sm:px-4 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs sm:text-[13px] border border-white/15 backdrop-blur-md transition-all active:scale-[0.98] cursor-pointer"
            >
              <TicketPercent className="w-4 h-4 text-gold-100 shrink-0" />
              <span>Promo</span>
              {activeVoucherCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-gold-500/95 text-[#181412] text-[10px] font-extrabold tabular-nums">
                  {activeVoucherCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right Interactive Live Database Menu Spotlight Card (Desktop) */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="hidden lg:flex flex-col gap-3 w-[300px] p-3.5 rounded-2xl bg-[#181412]/78 backdrop-blur-xl border border-white/15 shadow-ambient"
        >
          {activeDish ? (
            <>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-white/70">
                <span>Menu Andalan Dapur</span>
                <span className="text-emerald-300 bg-forest-500/30 px-2 py-0.5 rounded-full">
                  Halal &amp; Fresh
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.button
                  key={activeDish.id}
                  type="button"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => onSelectFeaturedMenu?.(activeDish)}
                  className="flex items-center gap-3 text-left group cursor-pointer"
                >
                  <img
                    src={activeDish.image}
                    alt={activeDish.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/15 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-heading font-bold text-xs text-white line-clamp-2 leading-snug group-hover:text-gold-100 transition-colors">
                      {activeDish.name}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-extrabold text-sm text-gold-100 tabular-nums">
                        {formatRupiah(activeDish.price)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-brand-500 group-hover:bg-brand-600 text-white text-[10px] font-bold transition-colors">
                        <Plus className="w-3 h-3" />
                        Pesan
                      </span>
                    </div>
                  </div>
                </motion.button>
              </AnimatePresence>

              {featuredDishes.length > 1 && (
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                    <Star className="w-3.5 h-3.5 text-gold-500 fill-gold-500" />
                    <span className="font-bold text-white tabular-nums">4.9</span>
                    <span>&middot;</span>
                    <Clock className="w-3 h-3 text-brand-300" />
                    <span>~{activeDish.preparationTimeMinutes || 8} mnt</span>
                  </div>

                  {/* Interactive Prev / Dots / Next Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Menu sebelumnya"
                      className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>

                    <div className="flex items-center gap-1">
                      {featuredDishes.map((dish, idx) => (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          aria-label={`Lihat ${dish.name}`}
                          className={`relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                            idx === safeIndex
                              ? 'w-6 bg-white/25'
                              : 'w-1.5 bg-white/30 hover:bg-white/60'
                          }`}
                        >
                          {idx === safeIndex && (
                            <motion.span
                              key={`progress-${safeIndex}-${isPaused ? 'paused' : 'play'}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: isPaused ? 1 : 1 }}
                              transition={{
                                duration: isPaused ? 0 : 4.5,
                                ease: 'linear',
                              }}
                              style={{ transformOrigin: 'left' }}
                              className="absolute inset-0 bg-brand-400 rounded-full"
                            />
                          )}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Menu berikutnya"
                      className="w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2 py-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-gold-500 fill-gold-500" />
                  <span className="font-heading font-bold text-sm text-white tabular-nums">4.9</span>
                  <span className="text-[11px] text-white/65">(320+ ulasan)</span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300 bg-forest-500/30 px-2 py-0.5 rounded-full">
                  Halal
                </span>
              </div>
              <p className="text-[11px] text-white/70">Memuat menu andalan dari database...</p>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
};
