import type { StoreSettings } from '@/types/pos';

const DEMO_SESSION_KEY = 'dm_demo_mode_active';

/**
 * Isolated Demo Mode (?demo=true) for Digital Menu.
 * Persists in sessionStorage for the current tab so visitors stay safely isolated from production Supabase.
 */
export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('demo');
    if (param === 'true' || param === '1') {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, 'true');
      return true;
    }
    if (param === 'false' || param === '0') {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      return false;
    }
    return window.sessionStorage.getItem(DEMO_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export const DEMO_STORE_SETTINGS: StoreSettings = {
  id: 'default',
  storeName: 'Kedai Nusantara (Demo)',
  address: 'Mode Simulasi Interaktif · Kota Malang, Jawa Timur',
  whatsapp: '081200000000',
  city: 'Kota Malang',
  province: 'Jawa Timur',
  isOpen: true,
  openTime: '00:00',
  closeTime: '23:59',
  isAutoSchedule: false,
  closedReason: 'Mode Simulasi Demo selalu buka 24 jam.',
};
