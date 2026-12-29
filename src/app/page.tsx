'use client';

import React, { useState, useEffect } from 'react';
import {
  ShoppingBasket,
  ArrowRight,
  Utensils,
  Sparkles,
  Database,
  X,
} from 'lucide-react';
import { getCategorySortRank } from '@/services/supabaseMenuService';
import { Header } from '@/components/Header';
import { HeroBanner } from '@/components/HeroBanner';
import { CategoryNav } from '@/components/CategoryNav';
import { StoreClosedBanner } from '@/components/StoreClosedBanner';
import { MenuItemCard } from '@/components/MenuItemCard';
import { MenuSkeleton } from '@/components/MenuSkeleton';
import { DesktopCartSidebar } from '@/components/DesktopCartSidebar';
import { AiMenuConcierge } from '@/components/AiMenuConcierge';
import { EnterpriseFooter } from '@/components/EnterpriseFooter';
import { ItemCustomizeModal } from '@/components/ItemCustomizeModal';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { OrderStatusModal } from '@/components/OrderStatusModal';
import { GoogleLoginModal } from '@/components/GoogleLoginModal';
import { OrderHistoryDrawer } from '@/components/OrderHistoryDrawer';
import { FloatingNotificationBanner } from '@/components/FloatingNotificationBanner';
import { FloatingOrderStatus } from '@/components/FloatingOrderStatus';
import { useCartStore } from '@/store/useCartStore';
import {
  CustomerUser,
  getStoredCustomerUser,
  setStoredCustomerUser,
  syncCustomerToSupabase,
  handleSupabaseLogout,
} from '@/services/authService';
import { MenuItem, OFFICIAL_STORE_WA } from '@/types/pos';
import { supabase } from '@/lib/supabaseClient';
import { useRealtimeMenuSync } from '@/hooks/useRealtimeMenuSync';
import { isDemoMode } from '@/lib/demoMode';

export default function Home() {
  // 1. Centralized Realtime & Mobile Wake Sync
  useRealtimeMenuSync();

  const {
    menuItems,
    menuDataSource,
    isLoadingMenu,
    fetchMenuItems,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    getItemCount,
    getTotalAmount,
    toggleCart,
    toggleVoucherModal,
  } = useCartStore();

  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState<boolean>(false);
  const [isAiConciergeOpen, setIsAiConciergeOpen] = useState<boolean>(false);
  const [activeScrollSlug, setActiveScrollSlug] = useState<string | null>(null);
  const [dismissDemoNotice, setDismissDemoNotice] = useState<boolean>(false);

  // Guest-First Authentication & Drawer State (NEVER blocks first-time visitors)
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null);
  const [isGoogleLoginOpen, setIsGoogleLoginOpen] = useState<boolean>(false);
  const [isSidebarDrawerOpen, setIsSidebarDrawerOpen] = useState<boolean>(false);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    let activeUser: CustomerUser | null = null;

    // 1. Clean legacy or new OAuth redirect query params without leaving tokens in address bar
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const loginSuccess = searchParams.get('login_success');
      const authStatus = searchParams.get('auth');
      const userParam = searchParams.get('user');

      if (loginSuccess === 'true' && userParam) {
        try {
          const jsonStr = atob(userParam.replace(/-/g, '+').replace(/_/g, '/'));
          const userObj = JSON.parse(jsonStr);
          if (userObj && userObj.email) {
            setStoredCustomerUser(userObj);
            activeUser = userObj;
          }
        } catch (err) {
          console.error('[Hydrate User Param Error]:', err);
        }
      }

      if (loginSuccess || userParam || authStatus) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    // 2. Check localStorage
    if (!activeUser) {
      activeUser = getStoredCustomerUser();
    }

    // 3. Check auth cookie set by OAuth callback
    if (!activeUser && typeof document !== 'undefined') {
      const match = document.cookie.match(/kedai_nyamleng_user=([^;]+)/);
      if (match) {
        try {
          const parsedCookie = JSON.parse(decodeURIComponent(match[1]));
          if (parsedCookie && parsedCookie.email) {
            activeUser = parsedCookie;
            setStoredCustomerUser(parsedCookie);
          }
        } catch (cookieErr) {
          console.warn('[Cookie User Parse Error]:', cookieErr);
        }
      }
    }

    // 4. Hydrate user passively (Guest-First: keep login modal closed by default)
    if (activeUser) {
      setCurrentUser(activeUser);
    }

    // Realtime Supabase Auth SSO State Listener
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const u = session.user;
        const ssoUser: CustomerUser = {
          id: u.id,
          googleId: u.user_metadata?.sub || u.id,
          name:
            u.user_metadata?.full_name ||
            u.user_metadata?.name ||
            u.email?.split('@')[0] ||
            'Pelanggan Kedai',
          email: u.email || '',
          phone: u.user_metadata?.phone || OFFICIAL_STORE_WA,
          avatarUrl:
            u.user_metadata?.avatar_url ||
            u.user_metadata?.picture ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
              u.email || 'user'
            )}`,
          provider: 'GOOGLE',
        };

        const synced = await syncCustomerToSupabase(ssoUser);
        setCurrentUser(synced);
        setIsGoogleLoginOpen(false);
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchMenuItems]);

  const handleLoginSuccess = (user: CustomerUser) => {
    setCurrentUser(user);
    setIsGoogleLoginOpen(false);
  };

  const handleLogout = async () => {
    await handleSupabaseLogout();
    setStoredCustomerUser(null);
    setCurrentUser(null);
    setIsSidebarDrawerOpen(false);
  };

  const itemCount = getItemCount();
  const totalAmount = getTotalAmount();

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  // Filter items based on active category & search query
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all'
        ? true
        : selectedCategory === 'promo'
        ? Boolean(
            item.tags &&
              (item.tags.includes('Hemat') ||
                (item.tags as string[]).includes('Promo') ||
                (item.tags as string[]).includes('Paket'))
          )
        : selectedCategory === 'camilan'
        ? item.categoryId === 'camilan' || item.categoryId === 'snack'
        : item.categoryId === selectedCategory;

    const matchesSearch = searchQuery
      ? item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.posSku.toLowerCase().includes(searchQuery.toLowerCase())
      : true;

    return matchesCategory && matchesSearch;
  });

  // Active Category Clean Label
  const activeCategoryName = React.useMemo(() => {
    if (selectedCategory === 'all') return null;
    const item = menuItems.find((m) => m.categoryId === selectedCategory);
    if (!item) return null;
    return (item.categoryName || item.categoryId).replace(/^[\p{Emoji}\s]+/u, '').trim();
  }, [selectedCategory, menuItems]);

  // Dynamic Category Section Grouping (clean typographic titles, zero OS emojis)
  const groupedSections = React.useMemo(() => {
    if (selectedCategory !== 'all' || searchQuery) {
      return null;
    }

    const map = new Map<string, { categoryName: string; slug: string; items: MenuItem[] }>();

    for (const item of filteredMenuItems) {
      const cleanName =
        (item.categoryName || item.categoryId || 'Menu Utama')
          .replace(/^[\p{Emoji}\s]+/u, '')
          .trim() || 'Menu Utama';
      const slug = item.categoryId || 'menu-utama';
      if (!map.has(slug)) {
        map.set(slug, { categoryName: cleanName, slug, items: [] });
      }
      map.get(slug)!.items.push(item);
    }

    const sections = Array.from(map.values()).map(({ categoryName, slug, items }) => ({
      slug,
      title: categoryName,
      order: getCategorySortRank(categoryName),
      items,
    }));

    sections.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return a.title.localeCompare(b.title);
    });

    return sections;
  }, [filteredMenuItems, selectedCategory, searchQuery]);

  // Precision Scroll-Spy (handles short 1-item sections & bottom-of-page smoothly!)
  useEffect(() => {
    if (selectedCategory !== 'all' || searchQuery || !groupedSections?.length) {
      setActiveScrollSlug(null);
      return;
    }

    let rafId = 0;

    const updateActiveSection = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-section-slug]')
      );
      if (sections.length === 0) return;

      // If user is near the very top (above catalog), keep "Semua Menu" highlighted
      const firstRect = sections[0].getBoundingClientRect();
      if (firstRect.top > 240) {
        setActiveScrollSlug(null);
        return;
      }

      // If user scrolled to the very bottom of page, activate the last category (e.g., Menu Minuman)
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        const lastSlug = sections[sections.length - 1].getAttribute('data-section-slug');
        setActiveScrollSlug(lastSlug);
        return;
      }

      // Otherwise find the last section whose top crossed the sticky trigger line (~175px)
      const triggerLine = 185;
      let currentSlug = sections[0].getAttribute('data-section-slug');
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= triggerLine) {
          currentSlug = sec.getAttribute('data-section-slug');
        } else {
          break;
        }
      }
      setActiveScrollSlug(currentSlug);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActiveSection();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [groupedSections, selectedCategory, searchQuery]);

  // Smooth Jump-to-Category when clicking tabs (GrabFood / GoFood / Square Online UX)
  const handleJumpToCategory = (catId: string) => {
    if (catId === 'all') {
      setSelectedCategory('all');
      setActiveScrollSlug(null);
      const anchor = document.getElementById('menu-catalog-anchor');
      if (anchor) {
        anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // If browsing "Semua Menu" without search, jump smoothly straight to that section so Scroll-Spy keeps working!
    if (selectedCategory === 'all' && !searchQuery) {
      const target = document.getElementById(`category-section-${catId}`);
      if (target) {
        setActiveScrollSlug(catId);
        const y = target.getBoundingClientRect().top + window.scrollY - 140;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        return;
      }
    }

    // Fallback: filter directly if search was active or section not in DOM
    setSelectedCategory(catId);
  };

  const handleOpenCustomize = (item: MenuItem) => {
    setSelectedMenuItem(item);
    setIsCustomizeOpen(true);
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-ink-primary font-sans flex flex-col">
      {/* 1. Single Compact Sticky App-Shell Navbar */}
      {isMounted && isDemoMode() && (
        <div className="bg-emerald-950 text-emerald-50 border-b border-emerald-800/70 px-4 py-2 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold">
                Mode Simulasi Menu Digital AI (Data Fiktif · Built by Strata Labs)
              </span>
            </div>
            <span className="text-[11px] text-emerald-200/90">
              Buka 24 Jam · Pesanan simulasi tidak dikirim ke dapur nyata
            </span>
          </div>
        </div>
      )}
      <Header
        onOpenSidebarDrawer={() => setIsSidebarDrawerOpen(true)}
        currentUser={currentUser}
        onLogoutSuccess={handleLogout}
        onOpenLoginModal={() => setIsGoogleLoginOpen(true)}
        onOpenAiConcierge={() => setIsAiConciergeOpen(true)}
      />

      {/* 2. Editorial Hero + Store Status Container */}
      <div className="max-w-7xl w-full mx-auto px-3.5 sm:px-4 md:px-6 pt-3.5 sm:pt-5 space-y-3">
        <StoreClosedBanner />

        {/* Graceful Demo Mode Banner (Only appears if Supabase Live POS is paused/standby) */}
        {isMounted && menuDataSource === 'demo_fallback' && !dismissDemoNotice && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white border border-parchment-border shadow-2xs text-xs text-ink-secondary">
            <div className="flex items-center gap-2 min-w-0">
              <Database className="w-3.5 h-3.5 text-brand-500 shrink-0" />
              <span className="truncate">
                <strong className="text-ink-primary">Mode Katalog Demo Aktif</strong> — Database POS
                live sedang standby; seluruh fitur pemesanan &amp; AI tetap dapat dicoba penuh.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDismissDemoNotice(true)}
              className="p-1 text-ink-muted hover:text-ink-primary rounded-lg cursor-pointer shrink-0"
              aria-label="Tutup pemberitahuan"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <HeroBanner
          onOpenAiConcierge={() => setIsAiConciergeOpen(true)}
          onOpenVouchers={() => toggleVoucherModal(true)}
          onSelectFeaturedMenu={handleOpenCustomize}
        />
      </div>

      {/* 3. Full-Width Sticky Category Bar (direct child of root so position:sticky stays docked all the way down!) */}
      <div id="menu-catalog-anchor" className="scroll-mt-16" />
      <CategoryNav
        activeScrollSlug={activeScrollSlug}
        onJumpToCategory={handleJumpToCategory}
      />

      {/* 4. Main Content Grid: Menu Catalog + Desktop Conversion Cart Sidebar */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-4 md:px-6 pt-4 sm:pt-5 pb-28 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Left Column: Menu Catalog */}
          <div className="lg:col-span-8 space-y-6">
            {/* Active Search or Single Category Filter Header */}
            {(searchQuery || activeCategoryName) && (
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-parchment-border">
                <div>
                  <h2 className="font-heading font-extrabold text-lg sm:text-xl text-ink-primary">
                    {searchQuery
                      ? `Hasil Pencarian "${searchQuery}"`
                      : activeCategoryName}
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                    Menampilkan {filteredMenuItems.length} hidangan tersedia
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 transition-colors cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
            )}

            {/* Loading Skeleton / Empty State / Catalog Grid */}
            {isLoadingMenu && menuItems.length === 0 ? (
              <MenuSkeleton />
            ) : filteredMenuItems.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-parchment-border space-y-3 shadow-soft-card">
                <div className="w-14 h-14 rounded-2xl bg-surface-muted border border-parchment-border flex items-center justify-center mx-auto">
                  <Utensils className="w-6 h-6 text-ink-muted" />
                </div>
                <h3 className="font-heading font-bold text-base text-ink-primary">
                  {searchQuery ? 'Menu Tidak Ditemukan' : 'Belum Ada Menu Aktif'}
                </h3>
                <p className="text-xs text-ink-secondary max-w-md mx-auto leading-relaxed">
                  {searchQuery
                    ? `Tidak ada menu yang cocok dengan "${searchQuery}". Coba kata kunci lain atau tanyakan ke Asisten Menu AI.`
                    : 'Daftar menu tersinkronisasi realtime dengan Kasir App dan akan otomatis muncul begitu tersedia.'}
                </p>
                {searchQuery && (
                  <div className="pt-2 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="px-4 py-2 rounded-xl bg-surface-muted hover:bg-surface-subtle text-ink-primary text-xs font-semibold cursor-pointer"
                    >
                      Reset Pencarian
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAiConciergeOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tanya Asisten AI</span>
                    </button>
                  </div>
                )}
              </div>
            ) : groupedSections ? (
              /* Categorized Editorial Sections View */
              <div className="space-y-9">
                {groupedSections.map((section) => (
                  <section
                    key={section.slug}
                    id={`category-section-${section.slug}`}
                    data-section-slug={section.slug}
                    className="space-y-4 scroll-mt-32"
                  >
                    <div className="flex items-end justify-between gap-3 pb-2.5 border-b border-parchment-border">
                      <div>
                        <h2 className="font-heading font-extrabold text-lg sm:text-xl text-ink-primary tracking-tight">
                          {section.title}
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-ink-muted tabular-nums">
                        {section.items.length} menu
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                      {section.items.map((item) => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          onOpenCustomize={handleOpenCustomize}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              /* Single Category / Search Grid */
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                {filteredMenuItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    onOpenCustomize={handleOpenCustomize}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Desktop Conversion Cart Sidebar */}
          <DesktopCartSidebar
            isMounted={isMounted}
            onOpenCustomize={handleOpenCustomize}
            onOpenAiConcierge={() => setIsAiConciergeOpen(true)}
          />
        </div>
      </main>

      {/* 5. Enterprise Footer */}
      <EnterpriseFooter />

      {/* Desktop Floating AI Concierge Pill (Bottom Right) */}
      <button
        type="button"
        onClick={() => setIsAiConciergeOpen(true)}
        className="hidden lg:inline-flex fixed bottom-6 right-6 z-30 items-center gap-2 h-11 px-4 rounded-full bg-ink-primary hover:bg-ink-primary/90 text-white font-heading font-semibold text-xs shadow-floating-cart border border-white/15 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-gold-500" />
        <span>Asisten Menu AI</span>
      </button>

      {/* Mobile Floating Bottom Cart Bar */}
      {isMounted && itemCount > 0 && (
        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-30 animate-slide-up pb-[env(safe-area-inset-bottom)]">
          <div className="bg-ink-primary text-white rounded-2xl p-3 shadow-floating-cart border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative p-2.5 bg-brand-500 text-white rounded-xl">
                <ShoppingBasket className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-gold-500 text-ink-primary text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-xs tabular-nums">
                  {itemCount}
                </span>
              </div>
              <div>
                <p className="text-[11px] text-white/65 font-medium">Total Pembayaran</p>
                <p className="font-heading text-base font-extrabold text-white tabular-nums">
                  {formatRupiah(totalAmount)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleCart(true)}
              className="h-10 px-4 bg-brand-500 hover:bg-brand-600 text-white font-heading font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span>Cek Keranjang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Modals, Drawers & Realtime Widgets */}
      <FloatingNotificationBanner />
      <FloatingOrderStatus />

      <AiMenuConcierge
        isOpen={isAiConciergeOpen}
        onClose={() => setIsAiConciergeOpen(false)}
        onOpenCustomize={handleOpenCustomize}
      />

      <GoogleLoginModal
        isOpen={isGoogleLoginOpen}
        onLoginSuccess={handleLoginSuccess}
      />

      <OrderHistoryDrawer
        isOpen={isSidebarDrawerOpen}
        onClose={() => setIsSidebarDrawerOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <ItemCustomizeModal
        item={selectedMenuItem}
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
      />

      <CartDrawer />
      <CheckoutModal />
      <OrderStatusModal />
    </div>
  );
}
