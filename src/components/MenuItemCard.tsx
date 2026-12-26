'use client';

import React, { memo } from 'react';
import { Plus, Minus, Flame, Star, Tag, Clock, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { MenuItem } from '@/types/pos';
import { useCartStore } from '@/store/useCartStore';

interface MenuItemCardProps {
  item: MenuItem;
  onOpenCustomize: (item: MenuItem) => void;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = memo(({ item, onOpenCustomize }) => {
  const { cartItems, addToCart, updateQuantity } = useCartStore();

  const itemInCartCount = cartItems
    .filter((ci) => ci.menuItem.id === item.id)
    .reduce((acc, ci) => acc + ci.quantity, 0);

  const hasOptions =
    (item.variantGroups && item.variantGroups.length > 0) ||
    (item.addOnGroups && item.addOnGroups.length > 0);

  const isAvailable = item.isAvailable !== false;

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAvailable) return;
    if (hasOptions) {
      onOpenCustomize(item);
    } else {
      addToCart(item);
      toast.success(`${item.name} ditambahkan ke keranjang`);
    }
  };

  const handleMinusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAvailable) return;
    const cartItem = cartItems.find((ci) => ci.menuItem.id === item.id);
    if (cartItem) {
      updateQuantity(cartItem.cartItemId, -1);
    }
  };

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  const primaryTag = item.tags?.[0];

  const renderTagBadge = () => {
    if (!primaryTag) return null;

    const styles: Record<string, { bg: string; icon: React.ReactNode }> = {
      Terlaris: {
        bg: 'bg-[#181412]/80 text-gold-100 border-white/15',
        icon: <Star className="w-2.5 h-2.5 text-gold-500 fill-gold-500" />,
      },
      Rekomendasi: {
        bg: 'bg-[#181412]/80 text-white border-white/15',
        icon: <Star className="w-2.5 h-2.5 text-gold-500 fill-gold-500" />,
      },
      Hemat: {
        bg: 'bg-forest-600/90 text-white border-emerald-300/25',
        icon: <Tag className="w-2.5 h-2.5" />,
      },
      Pedas: {
        bg: 'bg-brand-600/90 text-white border-brand-300/25',
        icon: <Flame className="w-2.5 h-2.5 fill-white" />,
      },
      Baru: {
        bg: 'bg-ink-primary/85 text-white border-white/15',
        icon: null,
      },
    };

    const cfg = styles[primaryTag] || {
      bg: 'bg-[#181412]/80 text-white border-white/15',
      icon: null,
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide backdrop-blur-md border shadow-xs ${cfg.bg}`}
      >
        {cfg.icon}
        <span>{primaryTag}</span>
      </span>
    );
  };

  return (
    <article
      onClick={() => {
        if (!isAvailable) return;
        onOpenCustomize(item);
      }}
      className={`group relative bg-white rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col justify-between h-full ${
        isAvailable
          ? 'border-parchment-border hover:border-brand-300/80 shadow-soft-card hover:shadow-ambient hover:-translate-y-0.5 cursor-pointer'
          : 'border-parchment-border/70 opacity-75 cursor-not-allowed bg-surface-muted/50'
      }`}
    >
      {/* Editorial 4:3 Food Photography */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-surface-muted">
        <img
          src={item.image}
          alt={item.name}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            isAvailable ? 'group-hover:scale-105' : 'grayscale contrast-75'
          }`}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Sold Out Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-ink-primary/50 backdrop-blur-[1.5px] flex items-center justify-center z-20">
            <span className="px-3 py-1 bg-white/95 text-ink-primary font-heading font-bold text-[11px] tracking-wider uppercase rounded-full shadow-md">
              Stok Habis
            </span>
          </div>
        )}

        {/* Curated Single Tag Badge (Top-Left) */}
        {primaryTag && (
          <div className="absolute top-2.5 left-2.5 z-10">{renderTagBadge()}</div>
        )}

        {/* Subtle Prep Time (Bottom-Right) */}
        {item.preparationTimeMinutes && isAvailable && (
          <span className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white/95 text-[10px] font-medium tabular-nums">
            <Clock className="w-2.5 h-2.5 text-gold-100" />
            <span>{item.preparationTimeMinutes} mnt</span>
          </span>
        )}
      </div>

      {/* Content Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-heading font-bold text-[13px] sm:text-[15px] text-ink-primary group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
            {item.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-ink-secondary line-clamp-2 leading-relaxed">
            {item.description}
          </p>
          {hasOptions && isAvailable && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-ink-muted pt-0.5">
              <SlidersHorizontal className="w-2.5 h-2.5" />
              <span>Bisa atur varian &amp; add-on</span>
            </span>
          )}
        </div>

        {/* Price & Action Bar */}
        <div className="pt-2.5 border-t border-parchment-border/70 flex items-center justify-between gap-2 mt-auto">
          <div className="min-w-0">
            <span className="font-heading font-extrabold text-[13px] sm:text-[15px] text-ink-primary tabular-nums block truncate">
              {formatRupiah(item.price)}
            </span>
          </div>

          <div className="shrink-0">
            {!isAvailable ? (
              <span className="inline-flex items-center px-2.5 py-1 bg-surface-muted text-ink-muted font-semibold text-[11px] rounded-xl">
                Habis
              </span>
            ) : itemInCartCount > 0 && !hasOptions ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 bg-ink-primary text-white p-0.5 rounded-xl shadow-xs"
              >
                <button
                  type="button"
                  onClick={handleMinusClick}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                  aria-label="Kurangi jumlah"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-bold text-xs px-1.5 tabular-nums">
                  {itemInCartCount}
                </span>
                <button
                  type="button"
                  onClick={handleAddClick}
                  className="w-6 h-6 flex items-center justify-center hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                  aria-label="Tambah jumlah"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAddClick}
                className="inline-flex items-center gap-1 h-8 px-2.5 sm:px-3 bg-brand-50 hover:bg-brand-500 text-brand-600 hover:text-white border border-brand-200/80 hover:border-brand-500 font-semibold text-[11px] sm:text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.3} />
                <span>{hasOptions ? 'Pilih' : 'Tambah'}</span>
                {itemInCartCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 bg-brand-500 group-hover:bg-white text-white group-hover:text-brand-600 rounded-full text-[10px] font-bold tabular-nums">
                    {itemInCartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});

MenuItemCard.displayName = 'MenuItemCard';
