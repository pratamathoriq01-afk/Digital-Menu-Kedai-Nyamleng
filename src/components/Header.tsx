'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Bike,
  User,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  ReceiptText,
  X,
  Sparkles,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { OrderType, OFFICIAL_STORE_WA } from '@/types/pos';
import { Logo } from './Logo';
import { CustomerUser, handleSupabaseLogout } from '@/services/authService';
import { ResponsiveModal } from '@/components/ui/responsive-modal';

interface HeaderProps {
  onOpenSidebarDrawer?: () => void;
  currentUser?: CustomerUser | null;
  onLogoutSuccess?: () => void;
  onOpenLoginModal?: () => void;
  onOpenAiConcierge?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSidebarDrawer,
  currentUser,
  onLogoutSuccess,
  onOpenLoginModal,
  onOpenAiConcierge,
}) => {
  const {
    orderType,
    setOrderType,
    searchQuery,
    setSearchQuery,
    storeSettings,
    isStoreOpen,
  } = useCartStore();

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isConfirmLogoutOpen, setIsConfirmLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setAvatarFailed(false);
  }, [currentUser?.avatarUrl]);

  // Keyboard shortcut: press "/" or Cmd/Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' &&
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA') ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOrderTypeChange = (type: OrderType) => {
    setOrderType(type);
  };

  const handleConfirmLogoutExecution = async () => {
    setIsLoggingOut(true);
    await handleSupabaseLogout();
    setIsLoggingOut(false);
    setIsConfirmLogoutOpen(false);
    setIsProfileModalOpen(false);
    if (onLogoutSuccess) onLogoutSuccess();
  };

  const open = isMounted ? isStoreOpen() : true;
  const userInitial = (currentUser?.name || currentUser?.email || 'P').charAt(0).toUpperCase();

  const renderUserAvatar = (sizeClass: string, textClass: string) => {
    if (currentUser?.avatarUrl && !avatarFailed) {
      return (
        <img
          src={currentUser.avatarUrl}
          alt={currentUser.name}
          onError={() => setAvatarFailed(true)}
          className={`${sizeClass} rounded-lg border border-parchment-border bg-surface-muted object-cover shrink-0`}
        />
      );
    }
    return (
      <span
        className={`${sizeClass} rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white font-heading font-bold ${textClass} flex items-center justify-center shrink-0`}
      >
        {userInitial}
      </span>
    );
  };

  return (
    <>
      {/* Single Compact Sticky Glass App-Shell Navbar */}
      <header className="sticky top-0 z-40 w-full bg-surface-canvas/90 backdrop-blur-xl border-b border-parchment-border/80 transition-colors">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-4 md:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Left: Official Kedai Nyamleng Logo + Live Store Status */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <a
              href="#"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-xl"
              aria-label="Kedai Nyamleng Beranda"
            >
              <Logo variant="horizontal" />
            </a>

            <div
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                open
                  ? 'bg-forest-50 text-forest-600 border-forest-200/80'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  open ? 'bg-forest-500 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span>
                {open
                  ? `Buka s/d ${storeSettings?.closeTime || '22:00'}`
                  : `Tutup · Buka ${storeSettings?.openTime || '08:00'}`}
              </span>
            </div>
          </div>

          {/* Center (Desktop): Order Type Segmented Switcher + Search */}
          <div className="hidden md:flex items-center gap-2.5 flex-1 max-w-2xl justify-center">
            <div className="relative flex items-center bg-surface-muted p-1 rounded-xl border border-parchment-border shrink-0">
              {(
                [
                  { id: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBag },
                  { id: 'DELIVERY', label: 'Delivery', icon: Bike },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = orderType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleOrderTypeChange(tab.id)}
                    className={`relative z-10 flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="desktopOrderTypePill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 bg-ink-primary rounded-lg shadow-xs -z-10"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1 max-w-sm">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
                strokeWidth={1.9}
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Cari menu, paket, atau minuman..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-12 text-xs sm:text-[13px] bg-white rounded-xl border border-parchment-border text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 transition-all shadow-2xs"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary rounded-md transition-colors cursor-pointer"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden lg:inline-flex items-center absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium text-ink-muted bg-surface-muted border border-parchment-border rounded-md pointer-events-none">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Right: AI Shortcut (Mobile) + History + Account */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onOpenAiConcierge && (
              <button
                type="button"
                onClick={onOpenAiConcierge}
                className="md:hidden inline-flex items-center gap-1 h-9 px-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-600 border border-brand-200/70 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                title="Asisten Menu AI"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSidebarDrawer}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl bg-white hover:bg-surface-muted text-ink-primary border border-parchment-border text-xs font-semibold transition-all shadow-2xs active:scale-95 cursor-pointer"
              title="Riwayat Pesanan"
              aria-label="Riwayat Pesanan"
            >
              <ReceiptText className="w-4 h-4 text-ink-secondary" strokeWidth={1.9} />
              <span className="hidden sm:inline">Riwayat</span>
            </button>

            {currentUser ? (
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="inline-flex items-center gap-2 h-9 pl-1.5 pr-2 sm:pr-3 rounded-xl bg-white hover:bg-surface-muted border border-parchment-border text-xs font-semibold text-ink-primary transition-all shadow-2xs active:scale-95 cursor-pointer"
                title="Kelola Profil Akun"
              >
                {renderUserAvatar('w-6 h-6', 'text-[11px]')}
                <span className="hidden sm:inline max-w-[96px] truncate">
                  {currentUser.name.split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-xl bg-ink-primary hover:bg-ink-primary/90 text-white text-xs font-semibold transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Masuk</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Compact Order Mode & Search Row */}
      <div className="md:hidden bg-surface-canvas border-b border-parchment-border/70 px-3.5 py-2.5 space-y-2">
        <div className="flex bg-surface-muted p-1 rounded-xl border border-parchment-border">
          <button
            type="button"
            onClick={() => handleOrderTypeChange('TAKEAWAY')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-[10px] transition-all cursor-pointer ${
              orderType === 'TAKEAWAY'
                ? 'bg-ink-primary text-white shadow-xs'
                : 'text-ink-secondary'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Takeaway</span>
          </button>
          <button
            type="button"
            onClick={() => handleOrderTypeChange('DELIVERY')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-[10px] transition-all cursor-pointer ${
              orderType === 'DELIVERY'
                ? 'bg-ink-primary text-white shadow-xs'
                : 'text-ink-secondary'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>Delivery</span>
          </button>
        </div>

        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
            strokeWidth={1.9}
          />
          <input
            type="text"
            placeholder="Cari menu, paket, atau minuman..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-9 text-xs bg-white rounded-xl border border-parchment-border text-ink-primary placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Connected Account Profile Modal */}
      {currentUser && (
        <ResponsiveModal
          open={isProfileModalOpen}
          onOpenChange={setIsProfileModalOpen}
          showCloseButton={true}
          desktopClassName="sm:max-w-sm rounded-3xl p-6 bg-white border border-parchment-border shadow-ambient-lg"
          mobileClassName="rounded-t-3xl p-6 bg-white border-t border-parchment-border"
        >
          <div className="space-y-5">
            <div className="text-center space-y-2.5 pt-1 flex flex-col items-center">
              {renderUserAvatar('w-16 h-16 !rounded-2xl shadow-soft-card', 'text-xl')}
              <div>
                <h3 className="font-heading font-bold text-base text-ink-primary">
                  {currentUser.name}
                </h3>
                <p className="text-xs font-medium text-ink-secondary">
                  {currentUser.email}
                </p>
                <p className="text-[11px] text-forest-600 font-semibold mt-1">
                  WA: {currentUser.phone || OFFICIAL_STORE_WA}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-forest-50 border border-forest-200/70 text-xs text-forest-700 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0" />
              <span>
                Terhubung dengan Akun{' '}
                {currentUser.provider === 'APPLE' ? 'Apple ID' : 'Google'} Terverifikasi
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsConfirmLogoutOpen(true)}
              className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar Akun</span>
            </button>
          </div>
        </ResponsiveModal>
      )}

      {/* Logout Confirmation Dialog */}
      {currentUser && (
        <ResponsiveModal
          open={isConfirmLogoutOpen}
          onOpenChange={setIsConfirmLogoutOpen}
          showCloseButton={false}
          desktopClassName="sm:max-w-sm rounded-3xl p-6 bg-white border border-parchment-border shadow-ambient-lg"
          mobileClassName="rounded-t-3xl p-6 bg-white border-t border-parchment-border"
        >
          <div className="space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200/80">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-heading font-bold text-base text-ink-primary">
                Konfirmasi Keluar Akun
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Anda akan keluar dari sesi <strong className="text-ink-primary">{currentUser.name}</strong>.
                Seluruh riwayat pesanan tetap tersimpan aman di akun Anda.
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => setIsConfirmLogoutOpen(false)}
                className="flex-1 py-2.5 px-4 bg-surface-muted hover:bg-surface-subtle text-ink-primary font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleConfirmLogoutExecution}
                className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isLoggingOut ? 'Memproses...' : 'Ya, Keluar'}</span>
              </button>
            </div>
          </div>
        </ResponsiveModal>
      )}
    </>
  );
};
