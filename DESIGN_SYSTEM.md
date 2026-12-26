# Kedai Nyamleng — Enterprise Design System Specification

Dokumen ini adalah sumber kebenaran (*single source of truth*) desain visual ekosistem **Kedai Nyamleng** (Menu Digital + Kasir App POS). Gunakan spesifikasi ini saat merombak UI/UX **Kasir App** di workspace terpisah agar kedua aplikasi terasa seperti **satu produk SaaS F&B enterprise yang serasi**.

---

## 1. Filosofi Desain: *Warm Culinary Luxury × Modern SaaS*

- **Hindari warna dingin generik (`slate-*`, `gray-500`, `blue-600`)** di permukaan utama; gunakan skala netral hangat (*Warm Alabaster*, *Stone*, *Espresso Ink*).
- **Prioritas Konten & Efisiensi:** Kurangi tumpukan header/chrome. Di Menu Digital fokus pada *appetite appeal* & konversi; di Kasir App fokus pada kecepatan input, keterbacaan angka, dan *zero visual clutter*.
- **Ikonografi Tunggal:** 100% **Lucide React** (`strokeWidth={1.85}` atau `2`). **Dilarang mencampur emoji sistem OS** (`📦`, `🍗`, `🐟`) di tombol navigasi, tab kategori, atau header tabel.

---

## 2. Token Warna Semantik

| Token | Hex | Peran di Menu Digital | Peran di Kasir App (POS) |
| :--- | :--- | :--- | :--- |
| `surface-canvas` | `#FAF8F5` | Latar halaman utama | Latar kanvas POS / area katalog |
| `surface-card` | `#FFFFFF` | Kartu menu, sidebar cart, modal | Kartu item POS, panel struk/bill, KPI card |
| `surface-muted` | `#F3EFEA` | Input, segmented pill, chip non-aktif | Bar filter, header tabel, chip non-aktif |
| `surface-subtle` | `#EAE4DB` | Hover state surface | Hover baris tabel, badge netral |
| `border-warm` / `parchment-border` | `#E7E1D8` | Garis tepi 1px di semua kartu & divider | Garis pemisah panel POS & tabel |
| `ink-primary` | `#181412` | Judul, harga utama, tombol gelap/tab aktif | Teks utama, nominal total, tab aktif |
| `ink-secondary` | `#57504B` | Deskripsi menu, label form | Sub-label, catatan pesanan, info pelanggan |
| `ink-muted` | `#8C837C` | Placeholder, metadata, waktu | Timestamp, SKU, placeholder |
| `brand-500` | `#C8431B` | CTA utama (*Artisan Terracotta*) | Tombol *Bayar / Proses Order*, badge notif baru |
| `brand-600` | `#A83513` | Hover CTA utama, angka total bayar | Hover tombol utama, highlight nominal |
| `brand-50` | `#FDF1EC` | Tint tombol `+ Tambah`, highlight add-on | Highlight item terpilih / order baru masuk |
| `forest-600` | `#145338` | Status **Buka**, **Voucher Aktif**, **Halal** | Status **Lunas (PAID)**, **Selesai**, profit positif |
| `forest-50` | `#ECF5F0` | Background badge status positif | Background pill status PAID / selesai |
| `gold-500` | `#C88A1E` | Rating bintang, aksen AI Concierge | Status **Pending / Diproses Dapur** |
| `rose-600` | `#E11D48` | Status **Tutup**, aksi hapus/logout | Status **Batal**, **Stok Habis**, void transaksi |

---

## 3. Tipografi & Angka

- **Heading / Display:** `Plus Jakarta Sans` (`font-heading`, weight `700`–`800`, `tracking: -0.02em`)
- **Body & UI:** `Inter` (`font-sans`, weight `400`–`600`)
- **Aturan Wajib Harga & Kuantitas:** Selalu tambahkan class `tabular-nums` (`font-variant-numeric: tabular-nums`) pada semua nominal Rupiah, subtotal, diskon, pajak, kembalian, dan angka statistik agar kolom sejajar sempurna.

---

## 4. Radius, Elevation & Motion

- **Radius:**
  - Input, tombol standar, pill kategori: `rounded-xl` (`12px`)
  - Kartu menu / kartu order: `rounded-2xl` (`16px`)
  - Container utama (Hero, Cart Sidebar, Modal): `rounded-3xl` (`24px`)
  - Status badge: `rounded-full`
- **Shadow:**
  - `shadow-soft-card`: `0 1px 2px rgba(24, 20, 18, 0.04), 0 6px 18px -4px rgba(24, 20, 18, 0.05)`
  - `shadow-ambient`: `0 1px 2px rgba(24, 20, 18, 0.04), 0 8px 24px -6px rgba(24, 20, 18, 0.06)`
  - `shadow-ambient-lg`: `0 4px 12px rgba(24, 20, 18, 0.06), 0 20px 40px -12px rgba(24, 20, 18, 0.12)`
- **Motion & Feedback:**
  - Gunakan `framer-motion` (`type: 'spring', stiffness: 450, damping: 35`) untuk perpindahan tab aktif (`layoutId`).
  - Gunakan `sonner` untuk toast notifikasi cepat (item masuk keranjang, pesanan masuk, status diupdate).

---

## 5. Snippet Konfigurasi Tailwind (Siap Salin ke Kasir App)

```js
colors: {
  surface: {
    canvas: '#FAF8F5',
    card: '#FFFFFF',
    muted: '#F3EFEA',
    subtle: '#EAE4DB',
  },
  ink: {
    primary: '#181412',
    secondary: '#57504B',
    muted: '#8C837C',
  },
  brand: {
    50: '#FDF1EC',
    100: '#FAE2D7',
    200: '#F3C2AE',
    300: '#E89B7D',
    400: '#DA6D46',
    500: '#C8431B',
    600: '#A83513',
    700: '#8A2A0E',
  },
  forest: {
    50: '#ECF5F0',
    100: '#D1E7DC',
    200: '#A7D0BC',
    500: '#1B6B49',
    600: '#145338',
    700: '#0E3D29',
  },
  gold: {
    50: '#FDF8EC',
    100: '#F9ECCB',
    500: '#C88A1E',
    600: '#A66F12',
  },
}
```

---

## 6. Panduan Adaptasi Khusus untuk Kasir App (POS Workspace)

Saat membuka **Kasir App** di workspace terpisah, terapkan pola berikut agar langsung setara dengan Menu Digital:

1. **Shell Layout POS (Desktop-First):**
   - Sidebar navigasi kiri ramping (`72px` collapsed atau `220px` expanded) berlatar `#181412` (`ink-primary`) dengan indikator aktif `brand-500`.
   - Topbar ringkas `56px` berisi judul halaman, indikator koneksi realtime (`● Live Sync` dalam `forest-600`), dan switcher cepat (POS / Kitchen / Order Online / Laporan AI).
2. **Grid Menu Kasir yang Cepat Dipindai:**
   - Gunakan kartu `rounded-2xl bg-white border border-[#E7E1D8]`, foto rasio `16:10` atau `4:3`, harga `tabular-nums`, dan indikator stok aktif/habis yang jelas tanpa emoji dobel.
3. **Panel Struk / Bill Kanan (`380px–420px`):**
   - Struktur identik dengan `DesktopCartSidebar.tsx` di Menu Digital (daftar item rapi, stepper `- 1 +`, potongan voucher/diskon, pajak, dan tombol aksi utama `brand-500`).
4. **Incoming Online Order Queue (Sinkronisasi dari Menu Digital):**
   - Bedakan status pesanan dengan pill warna semantik: `PENDING` (`gold`), `KITCHEN_PROCESSING` (`brand`), `READY` (`forest`), `COMPLETED` (`surface-muted`).
