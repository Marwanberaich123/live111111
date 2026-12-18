export type GiftId = 'rose' | 'heart' | 'doughnut' | 'crown' | 'car' | 'lion';

export interface GiftDef {
  id: GiftId;
  name: string;
  coins: number;
  baseMeters: number;
  color: string;
  glow: string;
  tier: 'light' | 'mid' | 'super' | 'mega';
  keywords: string[];
}

export const TIKTOK_GIFTS: GiftDef[] = [
  {
    id: 'rose',
    name: 'وردة',
    coins: 1,
    baseMeters: 4,
    color: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.45)',
    tier: 'light',
    keywords: ['rose', 'وردة', 'ورده'],
  },
  {
    id: 'heart',
    name: 'قلب',
    coins: 5,
    baseMeters: 12,
    color: '#EC4899',
    glow: 'rgba(236, 72, 153, 0.45)',
    tier: 'light',
    keywords: ['heart', 'finger heart', 'قلب', 'love'],
  },
  {
    id: 'doughnut',
    name: 'دونات',
    coins: 30,
    baseMeters: 32,
    color: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.45)',
    tier: 'mid',
    keywords: ['doughnut', 'donut', 'دونات'],
  },
  {
    id: 'crown',
    name: 'تاج',
    coins: 100,
    baseMeters: 64,
    color: '#EAB308',
    glow: 'rgba(234, 179, 8, 0.5)',
    tier: 'super',
    keywords: ['crown', 'sunglasses', 'تاج', 'نظارة'],
  },
  {
    id: 'car',
    name: 'سيارة',
    coins: 500,
    baseMeters: 130,
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.55)',
    tier: 'super',
    keywords: ['car', 'sports car', 'سيارة', 'lambo'],
  },
  {
    id: 'lion',
    name: 'أسد',
    coins: 1000,
    baseMeters: 230,
    color: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.65)',
    tier: 'mega',
    keywords: ['lion', 'أسد', 'اسد', 'universe'],
  },
];

export const SAMPLE_SUPPORTERS = [
  'ياسين_الأسطورة',
  'أحمد_كريم',
  'نورة_الرياض',
  'سليم_وهران',
  'فاطمة_الداربيضاء',
  'محمد_القاهرة',
  'زينب_بغداد',
  'أيمن_قرطاج',
  'خالد_الشمال',
  'سارة_تيك',
  'حمزة_السباق',
  'مريم_لايف',
  'عمر_صقر',
  'ريم_النجمة',
  'طارق_توربو',
  'وليد_الحماس',
];

export function matchGiftByNameOrCoins(name?: string, coins?: number): GiftDef {
  if (name) {
    const normalized = name.trim().toLowerCase();
    const matched = TIKTOK_GIFTS.find((g) =>
      g.keywords.some((k) => normalized.includes(k))
    );
    if (matched) return matched;
  }
  if (typeof coins === 'number' && coins > 0) {
    if (coins >= 800) return TIKTOK_GIFTS[5];
    if (coins >= 300) return TIKTOK_GIFTS[4];
    if (coins >= 80) return TIKTOK_GIFTS[3];
    if (coins >= 20) return TIKTOK_GIFTS[2];
    if (coins >= 5) return TIKTOK_GIFTS[1];
  }
  return TIKTOK_GIFTS[0];
}
