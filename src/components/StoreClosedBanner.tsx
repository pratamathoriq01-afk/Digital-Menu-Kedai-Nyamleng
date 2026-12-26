'use client';

import React from 'react';
import { Clock, AlertCircle, Phone } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { OFFICIAL_STORE_WA } from '@/types/pos';

export const StoreClosedBanner: React.FC = () => {
  const { storeSettings, isStoreOpen } = useCartStore();

  const isOpen = isStoreOpen();
  if (isOpen) return null;

  const openTime = storeSettings?.openTime || '08:00';
  const closeTime = storeSettings?.closeTime || '22:00';
  const closedReason = storeSettings?.closedReason || 'Kedai sedang istirahat / tutup sementara.';

  const waUrl = `https://wa.me/62${OFFICIAL_STORE_WA.replace(/^0/, '')}?text=${encodeURIComponent(
    'Halo Kedai Nyamleng, saya ingin menanyakan jadwal buka kedai dan pemesanan menu.'
  )}`;

  return (
    <div className="bg-ink-primary text-white rounded-2xl p-4 sm:p-5 shadow-ambient border border-rose-500/30 animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-rose-500/20 text-rose-300 rounded-xl shrink-0 border border-rose-400/25">
          <AlertCircle className="w-5 h-5" />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/25 text-rose-200 border border-rose-400/30">
              Toko Sedang Tutup
            </span>
            <span className="text-xs font-medium text-white/75 flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-rose-300" />
              Jam Operasional: {openTime} – {closeTime} WIB
            </span>
          </div>

          <h3 className="font-heading font-bold text-sm sm:text-[15px] leading-snug text-white">
            {closedReason}
          </h3>
          <p className="text-xs text-white/65 leading-relaxed">
            Anda tetap dapat melihat katalog menu &amp; harga. Pemesanan online kembali dibuka saat jam operasional.
          </p>
        </div>
      </div>

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 h-9 px-4 bg-white hover:bg-surface-muted text-ink-primary font-semibold text-xs rounded-xl shadow-xs transition-all active:scale-95 shrink-0 cursor-pointer"
      >
        <Phone className="w-3.5 h-3.5 text-forest-600" />
        <span>Hubungi WhatsApp</span>
      </a>
    </div>
  );
};
