import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const dynamic = 'force-dynamic';

interface CatalogItemInput {
  id: string;
  name: string;
  description?: string;
  price: number;
  categoryId?: string;
  categoryName?: string;
  tags?: string[];
  isAvailable?: boolean;
}

interface ConciergeRecommendation {
  menuItemId: string;
  badge: string;
  reason: string;
}

interface ConciergeResponse {
  assistantMessage: string;
  recommendations: ConciergeRecommendation[];
  engine: 'gemini' | 'smart-fallback';
}

function parseBudget(prompt: string): number | null {
  const rbMatch = prompt.match(/(\d{1,3})\s*(?:rb|ribu|k)\b/i);
  if (rbMatch) return parseInt(rbMatch[1], 10) * 1000;
  const fullMatch = prompt.match(/(?:rp\.?\s*)?(\d{2,3})[.,](\d{3})\b/i);
  if (fullMatch) return parseInt(fullMatch[1] + fullMatch[2], 10);
  return null;
}

function buildSmartFallback(prompt: string, catalog: CatalogItemInput[]): ConciergeResponse {
  const q = prompt.toLowerCase();
  const budget = parseBudget(q);
  const wantsSpicy = /pedas|sambal|geprek|rica|nampol/.test(q);
  const wantsMild = /tidak pedas|gak pedas|nggak pedas|anak|manis|gurih/.test(q);
  const wantsDrink = /minum|haus|segar|es|kopi|teh|jeruk/.test(q);
  const wantsSnack = /cemil|snack|ringan|dessert|gorengan|mendoan/.test(q);
  const wantsForTwo = /berdua|2 orang|dua orang|couple|rame|keluarga|sharing/.test(q);
  const wantsCheap = /hemat|murah|budget|dibawah|di bawah|under/.test(q);

  const scored = catalog.map((item) => {
    const text = `${item.name} ${item.description || ''} ${item.categoryName || ''} ${(item.tags || []).join(' ')}`.toLowerCase();
    const isDrink = item.categoryId === 'minuman' || text.includes('minum') || text.includes('es ');
    const isSnack = ['snack', 'camilan', 'dessert'].includes(item.categoryId || '') || text.includes('cemil') || text.includes('dessert');
    const isPaket = text.includes('paket') || text.includes('komplit') || item.categoryId === 'paket-hemat';

    let score = 10;
    let badge = 'Pilihan Tepat';
    let reason = `Cocok dengan preferensimu dengan harga Rp ${item.price.toLocaleString('id-ID')}.`;

    if (budget && item.price <= budget) {
      score += 20;
      badge = 'Sesuai Budget';
      reason = `Masuk budget di bawah Rp ${budget.toLocaleString('id-ID')} dan porsinya pas.`;
    } else if (budget && item.price > budget) {
      score -= 18;
    }

    if (wantsSpicy && /pedas|sambal|rica|geprek|korek|bebek|ayam/.test(text)) {
      score += 25;
      badge = 'Pedas Nampol';
      reason = 'Cita rasa bumbu rempah dan sambalnya juara untuk pecinta pedas.';
    }

    if (wantsMild) {
      if (/pedas|rica|geprek|korek/.test(text)) {
        score -= 20;
      } else {
        score += 18;
        badge = 'Gurih & Ramah';
        reason = 'Rasa gurih lembut tanpa sensasi pedas menyengat, cocok dinikmati semua usia.';
      }
    }

    if (wantsDrink && isDrink) {
      score += 28;
      badge = 'Segar Favorit';
      reason = 'Minuman segar yang pas untuk menemani hidangan utama atau pelepas dahaga.';
    }

    if (wantsSnack && isSnack) {
      score += 25;
      badge = 'Camilan Nikmat';
      reason = 'Pas untuk teman santai atau pelengkap menu utama.';
    }

    if (wantsForTwo && (text.includes('berdua') || isPaket)) {
      score += 30;
      badge = 'Pas Berdua';
      reason = 'Porsi lengkap dan lebih hemat untuk dinikmati berdua.';
    }

    if (wantsCheap && item.price <= 35000) {
      score += 16;
      if (isPaket) {
        score += 10;
        badge = 'Super Hemat';
        reason = 'Paket bernilai tinggi dengan harga terjangkau.';
      }
    }

    // Direct keyword matching
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    for (const w of words) {
      if (text.includes(w)) score += 12;
    }

    return { item, score, badge, reason };
  });

  scored.sort((a, b) => b.score - a.score || a.item.price - b.item.price);
  const top = scored.slice(0, 3);

  const msg = budget
    ? `Ini rekomendasi terbaik dari dapur Kedai Nyamleng yang pas dengan budget Rp ${budget.toLocaleString('id-ID')}:`
    : wantsForTwo
    ? 'Untuk makan berdua biar lebih puas dan hemat, ini pilihan terbaik dari menu kami:'
    : wantsSpicy
    ? 'Buat kamu pecinta pedas, ini hidangan dengan sambal & rempah paling mantap hari ini:'
    : 'Berikut kurasi menu terbaik dari Kedai Nyamleng yang paling cocok dengan keinginanmu:';

  return {
    assistantMessage: msg,
    recommendations: top.map((t) => ({
      menuItemId: t.item.id,
      badge: t.badge,
      reason: t.reason,
    })),
    engine: 'smart-fallback',
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = String(body?.prompt || '').trim();
    const rawCatalog: CatalogItemInput[] = Array.isArray(body?.catalog) ? body.catalog : [];

    if (!prompt) {
      return NextResponse.json(
        { success: false, message: 'Prompt tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const availableCatalog = rawCatalog.filter((item) => item && item.id && item.isAvailable !== false);
    if (availableCatalog.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Katalog menu sedang kosong.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const fallback = buildSmartFallback(prompt, availableCatalog);
      return NextResponse.json({ success: true, data: fallback });
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const modelCandidates = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
      let text = '';

      const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
        Promise.race([
          promise,
          new Promise<T>((_, reject) =>
            setTimeout(() => reject(new Error(`Gemini timeout after ${ms}ms`)), ms)
          ),
        ]);

      for (const modelName of modelCandidates) {
        try {
          const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4,
            },
          });

          const compactCatalog = availableCatalog.map((m) => ({
            id: m.id,
            name: m.name,
            category: m.categoryName || m.categoryId || 'Menu',
            price: m.price,
            description: (m.description || '').slice(0, 120),
            tags: m.tags || [],
          }));

          const systemPrompt = `Anda adalah Pramusaji & Culinary Concierge AI resmi untuk "Kedai Nyamleng Malang" (restoran kuliner khas Nusantara).
Tugas Anda: merekomendasikan 2 hingga 3 menu yang PALING SESUAI dengan permintaan pelanggan HANYA dari daftar katalog JSON di bawah ini.

ATURAN KETAT:
1. HANYA gunakan "id" yang persis ada di katalog JSON. Dilarang mengarang menu atau harga baru.
2. Jika pelanggan menyebut budget (misal "di bawah 30rb"), utamakan kombinasi/item yang masuk budget tersebut.
3. Jawab dalam Bahasa Indonesia yang hangat, sopan, ringkas, dan menggugah selera.
4. Kembalikan JSON valid dengan skema persis berikut:
{
  "assistantMessage": "1-2 kalimat ramah menjelaskan rekomendasi.",
  "recommendations": [
    {
      "menuItemId": "ID persis dari katalog",
      "badge": "Label 2 kata (misal: Pedas Favorit, Super Hemat, Segar Nikmat)",
      "reason": "1 kalimat singkat mengapa menu ini cocok."
    }
  ]
}

KATALOG TERSEDIA:
${JSON.stringify(compactCatalog)}

PERMINTAAN PELANGGAN:
"${prompt}"`;

          const result = await withTimeout(model.generateContent(systemPrompt), 7000);
          text = result.response.text();
          if (text) break;
        } catch (modelErr: any) {
          console.warn(`[AI Menu Concierge] Model ${modelName} error:`, modelErr?.message || modelErr);
        }
      }

      if (!text) throw new Error('All Gemini models failed');
      const parsed = JSON.parse(text);

      const validIdSet = new Set(availableCatalog.map((m) => m.id));
      const validRecs: ConciergeRecommendation[] = Array.isArray(parsed?.recommendations)
        ? parsed.recommendations
            .filter((r: any) => r && validIdSet.has(r.menuItemId))
            .slice(0, 3)
            .map((r: any) => ({
              menuItemId: String(r.menuItemId),
              badge: String(r.badge || 'Pilihan AI').slice(0, 24),
              reason: String(r.reason || 'Direkomendasikan sesuai seleramu.').slice(0, 140),
            }))
        : [];

      if (validRecs.length > 0) {
        return NextResponse.json({
          success: true,
          data: {
            assistantMessage: String(
              parsed.assistantMessage || 'Berikut rekomendasi terbaik dari dapur Kedai Nyamleng:'
            ),
            recommendations: validRecs,
            engine: 'gemini',
          } satisfies ConciergeResponse,
        });
      }
    } catch (aiErr: any) {
      console.warn('[AI Menu Concierge] Gemini fallback triggered:', aiErr?.message || aiErr);
    }

    // Automatic resilient fallback
    const fallback = buildSmartFallback(prompt, availableCatalog);
    return NextResponse.json({ success: true, data: fallback });
  } catch (err: any) {
    console.error('[AI Menu Concierge Exception]:', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memproses rekomendasi AI.' },
      { status: 500 }
    );
  }
}
