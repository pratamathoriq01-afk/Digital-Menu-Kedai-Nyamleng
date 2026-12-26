'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  TicketPercent,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/store/useCartStore';
import { Voucher } from '@/types/pos';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

export const PromoVoucherModal: React.FC = () => {
  const {
    isVoucherModalOpen,
    toggleVoucherModal,
    availableVouchers,
    appliedVoucher,
    applyVoucher,
    removeVoucher,
    getSubtotal,
  } = useCartStore();

  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!isVoucherModalOpen) {
      setFeedback(null);
    }
  }, [isVoucherModalOpen]);

  const subtotal = getSubtotal();

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  const handleSelectVoucher = (v: Voucher) => {
    if (appliedVoucher?.code === v.code) {
      removeVoucher();
      const msg = `Voucher "${v.code}" dilepas.`;
      setFeedback({ success: true, message: msg });
      toast.info(msg);
      return;
    }

    const result = applyVoucher(v.code);
    setFeedback(result);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <ResponsiveModal
      open={isVoucherModalOpen}
      onOpenChange={(open) => toggleVoucherModal(open)}
      showCloseButton={false}
      desktopClassName="sm:max-w-lg max-h-[85vh] p-0 overflow-hidden rounded-3xl border border-parchment-border shadow-ambient-lg bg-surface-canvas flex flex-col"
      mobileClassName="max-h-[88vh] p-0 overflow-hidden rounded-t-3xl border-t border-parchment-border bg-surface-canvas flex flex-col"
    >
      <div className="flex flex-col flex-1 min-h-0 max-h-[85vh] overflow-hidden">
        {/* Pinned Header with Prominent Close Button */}
        <div className="px-5 py-4 bg-white border-b border-parchment-border flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 border border-brand-200/70 flex items-center justify-center shrink-0">
              <TicketPercent className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading font-bold text-[15px] text-ink-primary truncate">
                Promo &amp; Voucher Diskon
              </h2>
              <p className="text-[11px] text-ink-muted">
                {availableVouchers.length} promo tersedia untuk pesananmu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleVoucherModal(false)}
            className="w-9 h-9 rounded-xl bg-surface-muted hover:bg-surface-subtle text-ink-secondary hover:text-ink-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Tutup Voucher"
          >
            <X className="w-4 h-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Independent Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3.5 text-ink-primary">
          {/* Info Banner */}
          <div className="bg-brand-50/80 border border-brand-200/80 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-brand-800">
            <Sparkles className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              Pilih voucher di bawah ini dengan 1 klik. Potongan diskon otomatis dihitung pada
              ringkasan pembayaran.
            </span>
          </div>

          {/* Inline Feedback Alert */}
          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 animate-fade-in ${
                feedback.success
                  ? 'bg-forest-50 text-forest-700 border border-forest-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {feedback.success ? (
                <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span className="flex-1">{feedback.message}</span>
            </div>
          )}

          {/* Voucher Cards */}
          {availableVouchers.length === 0 ? (
            <div className="py-10 text-center bg-white rounded-2xl border border-parchment-border space-y-2">
              <TicketPercent className="w-8 h-8 text-ink-muted mx-auto" />
              <p className="font-heading font-bold text-sm text-ink-primary">
                Belum Ada Voucher Aktif
              </p>
              <p className="text-xs text-ink-secondary">
                Nantikan promo spesial terbaru dari Kedai Nyamleng.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {availableVouchers.map((v) => {
                const isApplied = appliedVoucher?.code === v.code;
                const isEligible = subtotal >= v.minSubtotal;
                const discountLabel =
                  v.discountType === 'FIXED'
                    ? `Potongan ${formatRupiah(v.discountValue)}`
                    : `Diskon ${v.discountValue}%`;

                return (
                  <div
                    key={v.code}
                    className={`p-4 rounded-2xl border transition-all space-y-3 ${
                      isApplied
                        ? 'bg-forest-50/70 border-forest-500 shadow-soft-card ring-1 ring-forest-500/30'
                        : isEligible
                        ? 'bg-white border-parchment-border shadow-soft-card hover:border-brand-300'
                        : 'bg-white/75 border-parchment-border/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-heading font-extrabold text-[11px] tracking-wide text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-lg border border-brand-200/80">
                            {v.code}
                          </span>
                          <span className="text-[10px] font-bold bg-forest-50 text-forest-700 px-2 py-0.5 rounded-lg border border-forest-200/70 tabular-nums">
                            {discountLabel}
                          </span>
                        </div>
                        <h4 className="font-heading font-bold text-sm text-ink-primary leading-snug">
                          {v.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectVoucher(v)}
                        className={`shrink-0 h-9 px-3.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                          isApplied
                            ? 'bg-forest-600 hover:bg-forest-700 text-white shadow-xs'
                            : 'bg-brand-500 hover:bg-brand-600 text-white shadow-xs'
                        }`}
                      >
                        {isApplied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Terpakai</span>
                          </>
                        ) : (
                          <span>Pakai</span>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-ink-secondary leading-relaxed">{v.description}</p>

                    <div className="pt-2.5 border-t border-parchment-border/80 flex items-center justify-between text-[11px] text-ink-muted">
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-brand-500" />
                        <span>Berlaku s.d. {v.validUntil}</span>
                      </span>

                      <span className="font-semibold text-ink-secondary tabular-nums">
                        {v.minSubtotal > 0
                          ? `Min. ${formatRupiah(v.minSubtotal)}`
                          : 'Tanpa Min. Belanja'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pinned Footer */}
        <div className="px-5 py-3.5 bg-white border-t border-parchment-border shrink-0">
          <button
            type="button"
            onClick={() => toggleVoucherModal(false)}
            className="w-full h-11 px-4 bg-ink-primary hover:bg-ink-primary/90 text-white font-heading font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all cursor-pointer active:scale-[0.99]"
          >
            Selesai &amp; Tutup
          </button>
        </div>
      </div>
    </ResponsiveModal>
  );
};
