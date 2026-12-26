'use client';

import React, { useMemo } from 'react';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Utensils,
  TicketPercent,
  Sparkles,
  X,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/store/useCartStore';
import { MenuItem } from '@/types/pos';

interface DesktopCartSidebarProps {
  isMounted: boolean;
  onOpenCustomize: (item: MenuItem) => void;
  onOpenAiConcierge: () => void;
}

export const DesktopCartSidebar: React.FC<DesktopCartSidebarProps> = ({
  isMounted,
  onOpenCustomize,
  onOpenAiConcierge,
}) => {
  const {
    menuItems,
    cartItems,
    orderType,
    getSubtotal,
    getTaxAmount,
    getDiscountAmount,
    getTotalAmount,
    getItemCount,
    appliedVoucher,
    availableVouchers,
    removeVoucher,
    toggleVoucherModal,
    toggleCheckout,
    updateQuantity,
    removeFromCart,
    clearCart,
    addToCart,
  } = useCartStore();

  const itemCount = getItemCount();
  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const tax = getTaxAmount();
  const totalAmount = getTotalAmount();

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  // Smart Cross-Sell / Upsell Engine
  const upsellSuggestions = useMemo(() => {
    if (cartItems.length === 0 || menuItems.length === 0) return [];

    const inCartIds = new Set(cartItems.map((ci) => ci.menuItem.id));
    const hasDrink = cartItems.some(
      (ci) =>
        ci.menuItem.categoryId === 'minuman' ||
        (ci.menuItem.categoryName || '').toLowerCase().includes('minum')
    );

    const candidates = menuItems.filter((m) => m.isAvailable !== false && !inCartIds.has(m.id));

    if (!hasDrink) {
      const drinks = candidates.filter(
        (m) =>
          m.categoryId === 'minuman' ||
          (m.categoryName || '').toLowerCase().includes('minum')
      );
      if (drinks.length > 0) return drinks.slice(0, 2);
    }

    const snacksOrDesserts = candidates.filter((m) =>
      ['snack', 'camilan', 'dessert', 'alacarte', 'menu-tahu-tempe'].includes(m.categoryId)
    );
    return (snacksOrDesserts.length > 0 ? snacksOrDesserts : candidates).slice(0, 2);
  }, [cartItems, menuItems]);

  // Nearest eligible voucher for progress bar nudge
  const nextVoucherHint = useMemo(() => {
    if (appliedVoucher || cartItems.length === 0) return null;
    const active = availableVouchers
      .filter((v) => v.isActive)
      .sort((a, b) => a.minSubtotal - b.minSubtotal);

    if (active.length === 0) return null;
    const eligible = active.find((v) => subtotal >= v.minSubtotal);
    if (eligible) {
      return { type: 'ready' as const, voucher: eligible, remaining: 0, progress: 100 };
    }
    const target = active[0];
    const remaining = Math.max(target.minSubtotal - subtotal, 0);
    const progress =
      target.minSubtotal > 0 ? Math.min(Math.round((subtotal / target.minSubtotal) * 100), 100) : 100;
    return { type: 'progress' as const, voucher: target, remaining, progress };
  }, [appliedVoucher, availableVouchers, cartItems.length, subtotal]);

  const handleQuickUpsellAdd = (item: MenuItem) => {
    const hasRequiredVariants = item.variantGroups?.some((v) => v.required);
    if (hasRequiredVariants) {
      onOpenCustomize(item);
      return;
    }
    addToCart(item);
    toast.success(`${item.name} ditambahkan ke keranjang`);
  };

  return (
    <aside className="hidden lg:block lg:col-span-4 sticky top-[132px]">
      {/* Viewport-bounded independent scroll panel */}
      <div className="bg-white rounded-3xl border border-parchment-border shadow-ambient flex flex-col max-h-[calc(100vh-148px)] overflow-hidden">
        {/* 1. Pinned Header */}
        <div className="px-5 py-4 border-b border-parchment-border flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-200/70">
              <ShoppingBag className="w-4 h-4" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-[15px] text-ink-primary leading-none">
                  Ringkasan Pesanan
                </h3>
                {isMounted && itemCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-ink-primary text-white text-[10px] font-bold tabular-nums">
                    {itemCount}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-ink-muted mt-1">
                {orderType === 'TAKEAWAY' ? 'Ambil di Toko (Takeaway)' : 'Antar Pesanan (Delivery)'}
              </p>
            </div>
          </div>

          {isMounted && cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-ink-muted hover:text-rose-600 font-medium transition-colors cursor-pointer"
            >
              Hapus
            </button>
          )}
        </div>

        {/* 2. Independent Scrollable Middle Body */}
        {!isMounted || cartItems.length === 0 ? (
          <div className="py-10 px-5 text-center space-y-4 overflow-y-auto overscroll-contain">
            <div className="w-14 h-14 rounded-2xl bg-surface-muted border border-parchment-border flex items-center justify-center mx-auto">
              <Utensils className="w-6 h-6 text-ink-muted" strokeWidth={1.75} />
            </div>
            <div className="space-y-1">
              <p className="font-heading font-bold text-sm text-ink-primary">
                Keranjang Masih Kosong
              </p>
              <p className="text-xs text-ink-secondary max-w-[220px] mx-auto leading-relaxed">
                Pilih hidangan favoritmu dari katalog, atau minta rekomendasi cepat dari asisten AI.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAiConcierge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-600 border border-brand-200/80 text-xs font-semibold transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bantu Pilih Menu dengan AI</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
              {/* Cart Items List */}
              <div className="space-y-2.5">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-3 bg-surface-canvas rounded-2xl border border-parchment-border/90 space-y-2"
                  >
                    <div className="flex items-start gap-2.5">
                      {item.menuItem.image && (
                        <img
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          className="w-11 h-11 rounded-xl object-cover bg-surface-muted shrink-0 border border-parchment-border/60"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <h4 className="font-heading font-bold text-xs text-ink-primary line-clamp-1">
                            {item.menuItem.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-ink-muted hover:text-rose-600 p-0.5 transition-colors cursor-pointer shrink-0"
                            aria-label="Hapus Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[11px] text-ink-muted tabular-nums block mt-0.5">
                          {formatRupiah(item.unitPrice)} / porsi
                        </span>
                      </div>
                    </div>

                    {/* Variants & Addons Chips */}
                    {(item.selectedVariants.length > 0 || item.selectedAddOns.length > 0) && (
                      <div className="flex flex-wrap gap-1">
                        {item.selectedVariants.map((v) => (
                          <span
                            key={v.optionId}
                            className="text-[10px] font-medium bg-white px-2 py-0.5 rounded-md text-ink-secondary border border-parchment-border"
                          >
                            {v.optionName}
                          </span>
                        ))}
                        {item.selectedAddOns.map((a) => (
                          <span
                            key={a.optionId}
                            className="text-[10px] font-medium bg-brand-50 px-2 py-0.5 rounded-md text-brand-700 border border-brand-200/60"
                          >
                            +{a.optionName}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Quantity & Line Subtotal */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="inline-flex items-center gap-1 bg-white border border-parchment-border rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          className="w-6 h-6 flex items-center justify-center text-ink-secondary hover:text-ink-primary rounded-md hover:bg-surface-muted transition-colors cursor-pointer"
                          aria-label="Kurangi"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1.5 tabular-nums text-ink-primary">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          className="w-6 h-6 flex items-center justify-center text-ink-secondary hover:text-ink-primary rounded-md hover:bg-surface-muted transition-colors cursor-pointer"
                          aria-label="Tambah"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-heading font-bold text-xs text-ink-primary tabular-nums">
                        {formatRupiah(item.itemSubtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Smart Cross-Sell / Upsell Module */}
              {upsellSuggestions.length > 0 && (
                <div className="p-3 rounded-2xl bg-surface-muted/70 border border-parchment-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-ink-primary flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-brand-500" />
                      Lengkapi Pesananmu
                    </span>
                    <span className="text-[10px] text-ink-muted">Rekomendasi</span>
                  </div>
                  <div className="space-y-1.5">
                    {upsellSuggestions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 bg-white p-2 rounded-xl border border-parchment-border/80"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-9 h-9 rounded-lg object-cover shrink-0 bg-surface-muted"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-ink-primary truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] font-bold text-brand-600 tabular-nums">
                              {formatRupiah(item.price)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickUpsellAdd(item)}
                          className="shrink-0 w-7 h-7 rounded-lg bg-brand-50 hover:bg-brand-500 text-brand-600 hover:text-white border border-brand-200/80 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inline Voucher & Progress Strip */}
              <div>
                {appliedVoucher ? (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-forest-50 border border-forest-200/80">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-forest-700 truncate">
                          {appliedVoucher.code} Terpasang
                        </p>
                        <p className="text-[10px] text-forest-600 tabular-nums">
                          Hemat {formatRupiah(discount)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeVoucher}
                      className="p-1 text-forest-600 hover:text-rose-600 rounded-md cursor-pointer"
                      aria-label="Lepas voucher"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleVoucherModal(true)}
                    className="w-full p-2.5 rounded-xl bg-brand-50/70 hover:bg-brand-50 border border-dashed border-brand-300/80 text-left transition-all cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                        <TicketPercent className="w-4 h-4 text-brand-500 shrink-0" />
                        <span className="truncate">
                          {nextVoucherHint?.type === 'ready'
                            ? `Voucher ${nextVoucherHint.voucher.code} siap dipakai!`
                            : 'Pakai Voucher Promo'}
                        </span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                    </div>
                    {nextVoucherHint?.type === 'progress' && (
                      <div className="space-y-1">
                        <p className="text-[10px] text-ink-secondary tabular-nums">
                          Tambah <strong>{formatRupiah(nextVoucherHint.remaining)}</strong> lagi untuk
                          kode <strong>{nextVoucherHint.voucher.code}</strong>
                        </p>
                        <div className="w-full h-1.5 rounded-full bg-brand-200/60 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-500 transition-all duration-300"
                            style={{ width: `${nextVoucherHint.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* 3. Pinned Pricing & Checkout Footer */}
            <div className="px-5 py-4 border-t border-parchment-border bg-white space-y-3 shrink-0 shadow-[0_-4px_16px_rgba(24,20,18,0.04)]">
              <div className="space-y-1.5 text-xs text-ink-secondary">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-ink-primary tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-forest-600">
                    <span>Diskon Voucher</span>
                    <span className="font-semibold tabular-nums">-{formatRupiah(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Pajak Resto (PB1 10%)</span>
                  <span className="font-semibold text-ink-primary tabular-nums">
                    {formatRupiah(tax)}
                  </span>
                </div>
                <div className="pt-2 border-t border-parchment-border flex justify-between items-center">
                  <span className="font-heading font-bold text-sm text-ink-primary">
                    Total Bayar
                  </span>
                  <span className="font-heading font-extrabold text-base text-brand-600 tabular-nums">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleCheckout(true)}
                className="w-full h-11 px-4 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white font-heading font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Lanjut ke Pembayaran</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
