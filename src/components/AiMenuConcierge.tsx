'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Plus,
  ShoppingBag,
  X,
  Loader2,
  ChefHat,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ResponsiveModal } from '@/components/ui/responsive-modal';
import { useCartStore } from '@/store/useCartStore';
import { MenuItem } from '@/types/pos';

interface AiMenuConciergeProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCustomize: (item: MenuItem) => void;
}

interface AiRecommendationResult {
  assistantMessage: string;
  recommendations: Array<{
    menuItemId: string;
    badge: string;
    reason: string;
  }>;
  engine: 'gemini' | 'smart-fallback';
}

const QUICK_PROMPTS = [
  'Menu pedas & hemat di bawah Rp 35rb',
  'Paket makan berdua paling puas',
  'Menu gurih tidak pedas',
  'Rekomendasi minuman segar & camilan',
];

export const AiMenuConcierge: React.FC<AiMenuConciergeProps> = ({
  isOpen,
  onClose,
  onOpenCustomize,
}) => {
  const { menuItems, addToCart } = useCartStore();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AiRecommendationResult | null>(null);
  const [lastQuery, setLastQuery] = useState('');

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  const runConcierge = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean || isLoading) return;

    setIsLoading(true);
    setLastQuery(clean);
    setPrompt('');

    try {
      const res = await fetch('/api/ai/menu-concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          catalog: menuItems.map((m) => ({
            id: m.id,
            name: m.name,
            description: m.description,
            price: m.price,
            categoryId: m.categoryId,
            categoryName: m.categoryName,
            tags: m.tags,
            isAvailable: m.isAvailable,
          })),
        }),
      });

      const json = await res.json();
      if (json?.success && json?.data) {
        setResult(json.data);
      } else {
        toast.error(json?.message || 'Gagal memuat rekomendasi AI.');
      }
    } catch {
      toast.error('Koneksi ke asisten menu gagal. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const resolvedRecommendations = (result?.recommendations || [])
    .map((rec) => {
      const item = menuItems.find((m) => m.id === rec.menuItemId);
      if (!item) return null;
      return { ...rec, item };
    })
    .filter((x): x is { menuItemId: string; badge: string; reason: string; item: MenuItem } => x !== null);

  const bundleTotal = resolvedRecommendations.reduce((sum, r) => sum + r.item.price, 0);

  const handleAddSingle = (item: MenuItem) => {
    const hasRequiredVariants = item.variantGroups?.some((v) => v.required);
    if (hasRequiredVariants) {
      onClose();
      onOpenCustomize(item);
      return;
    }
    addToCart(item);
    toast.success(`${item.name} ditambahkan ke keranjang`);
  };

  const handleAddAllRecommended = () => {
    resolvedRecommendations.forEach(({ item }) => {
      addToCart(item);
    });
    toast.success(`${resolvedRecommendations.length} menu rekomendasi masuk keranjang`);
    onClose();
  };

  return (
    <ResponsiveModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      showCloseButton={false}
      desktopClassName="sm:max-w-xl max-h-[86vh] p-0 overflow-hidden rounded-3xl border border-parchment-border shadow-ambient-lg bg-surface-canvas flex flex-col"
      mobileClassName="max-h-[90vh] p-0 overflow-hidden rounded-t-3xl border-t border-parchment-border bg-surface-canvas flex flex-col"
    >
      <div className="flex flex-col flex-1 min-h-0 max-h-[86vh] overflow-hidden">
        {/* Refined Dark Editorial Header */}
        <div className="relative px-5 py-4 bg-ink-primary text-white flex items-center justify-between overflow-hidden shrink-0">
          <div className="absolute -right-10 -top-10 w-36 h-36 bg-brand-500/30 rounded-full blur-2xl pointer-events-none" />
          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md ring-1 ring-white/15">
              <Sparkles className="w-5 h-5 text-gold-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-base text-white">
                  Asisten Menu AI
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-gold-100 text-[10px] font-semibold border border-white/15">
                  Gemini Concierge
                </span>
              </div>
              <p className="text-[11px] text-white/65 mt-0.5">
                Rekomendasi hidangan personal langsung dari katalog aktif hari ini
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="relative p-2 rounded-xl hover:bg-white/10 text-white/75 hover:text-white transition-colors cursor-pointer"
            aria-label="Tutup Asisten AI"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Quick Intent Chips */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-brand-500" />
              Pilih Cepat atau Tulis Keinginanmu
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isLoading}
                  onClick={() => runConcierge(chip)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-brand-50 text-ink-primary hover:text-brand-700 border border-parchment-border hover:border-brand-300 text-xs font-medium transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="p-6 rounded-2xl bg-white border border-parchment-border text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto border border-brand-200/70">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="font-heading font-bold text-sm text-ink-primary">
                  Menyiapkan kurasi menu untukmu...
                </p>
                <p className="text-xs text-ink-muted">
                  Mencocokkan &ldquo;{lastQuery}&rdquo; dengan stok dapur aktif
                </p>
              </div>
            </div>
          )}

          {/* Initial Empty Welcome */}
          {!isLoading && !result && (
            <div className="p-6 rounded-2xl bg-white border border-parchment-border text-center space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-surface-muted border border-parchment-border flex items-center justify-center mx-auto">
                <ChefHat className="w-6 h-6 text-brand-500" strokeWidth={1.8} />
              </div>
              <h3 className="font-heading font-bold text-sm text-ink-primary">
                Bingung mau pesan apa hari ini?
              </h3>
              <p className="text-xs text-ink-secondary max-w-sm mx-auto leading-relaxed">
                Sebutkan budget, selera pedas, atau jumlah orang — Asisten AI kami akan
                memilihkan kombinasi menu paling pas dan bisa langsung masuk keranjang.
              </p>
            </div>
          )}

          {/* AI Recommendation Results */}
          {!isLoading && result && (
            <div className="space-y-3.5 animate-fade-in">
              {/* Assistant Bubble */}
              <div className="p-3.5 rounded-2xl bg-white border border-parchment-border shadow-soft-card space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-ink-muted">
                    Permintaan: &ldquo;{lastQuery}&rdquo;
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest-50 text-forest-600 border border-forest-200/70">
                    {result.engine === 'gemini' ? 'Gemini AI' : 'Smart Match'}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-ink-primary leading-relaxed font-medium">
                  {result.assistantMessage}
                </p>
              </div>

              {/* Recommended Menu Cards */}
              <div className="space-y-2.5">
                {resolvedRecommendations.map(({ item, badge, reason }) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-parchment-border hover:border-brand-300/80 shadow-soft-card transition-all"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-surface-muted border border-parchment-border/70"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-bold">
                          {badge}
                        </span>
                      </div>
                      <h4 className="font-heading font-bold text-xs sm:text-sm text-ink-primary truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-ink-secondary line-clamp-2 leading-snug">
                        {reason}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="font-heading font-extrabold text-xs sm:text-sm text-ink-primary tabular-nums">
                        {formatRupiah(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddSingle(item)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-[11px] font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 1-Click Add All Bundle CTA */}
              {resolvedRecommendations.length > 1 && (
                <button
                  type="button"
                  onClick={handleAddAllRecommended}
                  className="w-full h-11 px-4 rounded-xl bg-ink-primary hover:bg-ink-primary/90 text-white font-heading font-bold text-xs sm:text-sm flex items-center justify-between transition-all shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-gold-100" />
                    Tambah Semua Rekomendasi ({resolvedRecommendations.length} Menu)
                  </span>
                  <span className="tabular-nums text-gold-100">{formatRupiah(bundleTotal)}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Bottom Prompt Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runConcierge(prompt);
          }}
          className="p-4 bg-white border-t border-parchment-border flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Misal: Lagi pengen ayam + minuman dingin budget 45rb..."
            disabled={isLoading}
            className="flex-1 h-10 px-3.5 text-xs sm:text-[13px] bg-surface-canvas rounded-xl border border-parchment-border text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 transition-all"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className="h-10 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>
    </ResponsiveModal>
  );
};
