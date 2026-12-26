'use client';

import React, { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Utensils,
  Edit3,
  MessageSquareText,
  TicketPercent,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/store/useCartStore';
import { Sheet, SheetContent } from '@/components/ui/sheet';

export const CartDrawer: React.FC = () => {
  const {
    menuItems,
    cartItems,
    isCartOpen,
    toggleCart,
    updateQuantity,
    updateItemNotes,
    removeFromCart,
    clearCart,
    addToCart,
    orderType,
    orderNotes,
    setOrderNotes,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getTotalAmount,
    appliedVoucher,
    removeVoucher,
    toggleVoucherModal,
    toggleCheckout,
  } = useCartStore();

  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const tax = getTaxAmount();
  const total = getTotalAmount();

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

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
    return candidates.slice(0, 2);
  }, [cartItems, menuItems]);

  const handleProceedToCheckout = () => {
    toggleCart(false);
    toggleCheckout(true);
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={(open) => !open && toggleCart(false)}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full sm:w-[420px] max-w-full bg-surface-canvas flex flex-col p-0 border-l border-parchment-border shadow-ambient-lg h-full"
      >
        {/* Clean Warm Header */}
        <div className="px-5 py-4 bg-white border-b border-parchment-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-200/70">
              <ShoppingBag className="w-4 h-4" strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="font-heading font-bold text-[15px] text-ink-primary">
                Keranjang Pesanan
              </h2>
              <p className="text-[11px] text-ink-muted">
                {orderType === 'TAKEAWAY' ? 'Ambil di Toko (Takeaway)' : 'Antar Pesanan (Delivery)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-ink-muted hover:text-rose-600 font-medium px-2 py-1 rounded-lg hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleCart(false)}
              className="p-2 hover:bg-surface-muted rounded-xl transition-colors text-ink-secondary hover:text-ink-primary cursor-pointer"
              aria-label="Tutup Keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items & Upsell */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-surface-muted border border-parchment-border flex items-center justify-center">
                <Utensils className="w-7 h-7 text-ink-muted" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base text-ink-primary">
                  Keranjang Masih Kosong
                </h3>
                <p className="text-xs text-ink-secondary max-w-xs mt-1 leading-relaxed">
                  Pilih menu makanan atau minuman kesukaanmu dan tambahkan ke keranjang.
                </p>
              </div>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white p-3.5 rounded-2xl border border-parchment-border shadow-soft-card space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-14 h-14 object-cover rounded-xl bg-surface-muted flex-shrink-0 border border-parchment-border/60"
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="font-heading font-bold text-xs sm:text-sm text-ink-primary truncate">
                        {item.menuItem.name}
                      </h4>
                      <p className="text-xs font-bold text-brand-600 tabular-nums mt-0.5">
                        {formatRupiah(item.unitPrice)}
                      </p>

                      {item.selectedVariants.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {item.selectedVariants.map((v) => (
                            <span
                              key={v.optionId}
                              className="text-[10px] bg-surface-muted text-ink-secondary px-2 py-0.5 rounded-md font-medium"
                            >
                              {v.optionName}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.selectedAddOns.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.selectedAddOns.map((a) => (
                            <span
                              key={a.optionId}
                              className="text-[10px] bg-brand-50 text-brand-700 px-2 py-0.5 rounded-md font-medium"
                            >
                              +{a.optionName}
                            </span>
                          ))}
                        </div>
                      )}

                      {editingItemId === item.cartItemId ? (
                        <div className="mt-2 space-y-1">
                          <input
                            type="text"
                            placeholder="Contoh: Sedikit pedas, es dipisah"
                            value={item.itemNotes || ''}
                            onChange={(e) => updateItemNotes(item.cartItemId, e.target.value)}
                            onBlur={() => setEditingItemId(null)}
                            autoFocus
                            className="w-full text-[11px] p-2 bg-surface-canvas border border-brand-300 rounded-lg text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingItemId(null)}
                            className="text-[10px] text-brand-600 font-semibold underline block"
                          >
                            Simpan Catatan
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingItemId(item.cartItemId)}
                          className="flex items-center gap-1 text-[11px] text-ink-secondary bg-surface-muted hover:bg-surface-subtle px-2 py-1 rounded-lg mt-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 text-ink-muted" />
                          <span className="truncate max-w-[190px]">
                            {item.itemNotes ? `Catatan: ${item.itemNotes}` : '+ Tambah catatan'}
                          </span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-ink-muted hover:text-rose-600 p-1 cursor-pointer"
                      aria-label="Hapus Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pt-2.5 border-t border-parchment-border/80 flex items-center justify-between">
                    <div className="flex items-center border border-parchment-border rounded-xl bg-surface-muted p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, -1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-ink-primary transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-bold text-xs tabular-nums text-ink-primary">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-ink-primary transition-colors cursor-pointer"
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

              {/* Smart Upsell for Mobile Drawer */}
              {upsellSuggestions.length > 0 && (
                <div className="p-3 bg-white rounded-2xl border border-parchment-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink-primary flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                      Lengkapi Pesananmu
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {upsellSuggestions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-surface-canvas border border-parchment-border/80"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ink-primary truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] font-bold text-brand-600 tabular-nums">
                              {formatRupiah(item.price)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(item);
                            toast.success(`${item.name} ditambahkan`);
                          }}
                          className="shrink-0 w-7 h-7 rounded-lg bg-brand-50 hover:bg-brand-500 text-brand-600 hover:text-white border border-brand-200/80 flex items-center justify-center transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Global Order Note */}
              <div className="p-3.5 bg-white rounded-2xl border border-parchment-border shadow-soft-card space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-xs text-ink-primary">
                  <MessageSquareText className="w-3.5 h-3.5 text-brand-500" />
                  <span>Catatan Pesanan / Pengiriman (Opsional)</span>
                </div>
                <textarea
                  rows={2}
                  placeholder="Contoh: Siapkan alat makan 2 pasang, atau titip ke resepsionis"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full text-xs p-2.5 bg-surface-canvas rounded-xl border border-parchment-border text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer: Voucher + Pricing + Checkout */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 bg-white border-t border-parchment-border space-y-3 shadow-ambient-lg">
            {/* Inline Voucher Row */}
            {appliedVoucher ? (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-forest-50 border border-forest-200/80">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0" />
                  <span className="text-xs font-bold text-forest-700 truncate">
                    {appliedVoucher.code} (-{formatRupiah(discount)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={removeVoucher}
                  className="text-forest-600 hover:text-rose-600 p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => toggleVoucherModal(true)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-brand-50/80 hover:bg-brand-50 border border-dashed border-brand-300/80 text-xs font-semibold text-brand-700 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <TicketPercent className="w-4 h-4 text-brand-500" />
                  Gunakan Voucher Promo
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-500" />
              </button>
            )}

            <div className="space-y-1.5 text-xs text-ink-secondary">
              <div className="flex justify-between">
                <span>Subtotal Pesanan</span>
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
                  Total Pembayaran
                </span>
                <span className="font-heading font-extrabold text-base text-brand-600 tabular-nums">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full h-11 px-4 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white font-heading font-bold text-sm rounded-xl shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Lanjut ke Pembayaran</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
