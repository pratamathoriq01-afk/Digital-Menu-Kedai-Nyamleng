'use client';

import React from 'react';
import { MapPin, Clock, Phone, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { Logo } from './Logo';
import { useCartStore } from '@/store/useCartStore';
import { OFFICIAL_STORE_WA } from '@/types/pos';

export const EnterpriseFooter: React.FC = () => {
  const { storeSettings, menuDataSource } = useCartStore();

  const waUrl = `https://wa.me/62${OFFICIAL_STORE_WA.replace(/^0/, '')}?text=${encodeURIComponent(
    'Halo Kedai Nyamleng, saya ingin bertanya tentang menu atau pesanan.'
  )}`;

  return (
    <footer className="mt-16 border-t border-parchment-border bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-parchment-border">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <Logo variant="horizontal" />
            <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed max-w-sm">
              Menyajikan cita rasa kuliner Nusantara autentik di Malang dengan pengalaman
              pemesanan digital instan, pembayaran QRIS dinamis, dan sinkronisasi dapur realtime.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-50 text-forest-700 border border-forest-200/70 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                100% Bahan Segar &amp; Halal
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-muted text-ink-secondary border border-parchment-border text-[11px] font-medium">
                <Zap className="w-3.5 h-3.5 text-brand-500" />
                {menuDataSource === 'live' ? 'POS Live Sync' : 'Demo Catalog Mode'}
              </span>
            </div>
          </div>

          {/* Outlet Info */}
          <div className="md:col-span-4 space-y-2.5">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-ink-muted">
              Lokasi &amp; Jam Operasional
            </h4>
            <div className="space-y-2 text-xs text-ink-secondary">
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>
                  {storeSettings?.address ||
                    'Jl. Laksada Adi Sucipto Gg.14 No. 42, Blimbing, Kota Malang, Jawa Timur'}
                </span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Clock className="w-4 h-4 text-brand-500 shrink-0" />
                <span>
                  Setiap Hari · {storeSettings?.openTime || '08:00'} –{' '}
                  {storeSettings?.closeTime || '22:00'} WIB
                </span>
              </p>
            </div>
          </div>

          {/* Customer Support */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-ink-muted">
              Layanan Pelanggan
            </h4>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Butuh pesanan katering, grup besar, atau bantuan transaksi?
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Chat WhatsApp Outlet</span>
            </a>
          </div>
        </div>

        {/* Bottom Enterprise Architecture Credit Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-ink-muted">
          <p>&copy; {new Date().getFullYear()} Kedai Nyamleng Malang. Seluruh hak cipta dilindungi.</p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-canvas border border-parchment-border text-ink-secondary font-medium">
            <Sparkles className="w-3 h-3 text-brand-500" />
            <span>Integrated Digital Ordering &middot; Realtime POS &middot; AI Menu Concierge</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
