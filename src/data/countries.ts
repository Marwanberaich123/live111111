export interface CountryDef {
  id: string;
  name: string;
  code: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  defaultActive: boolean;
  aliases: string[];
  isCustom?: boolean;
}

export const DEFAULT_COUNTRIES: CountryDef[] = [
  {
    id: 'ma',
    name: 'المغرب',
    code: 'MA',
    primaryColor: '#C1272D',
    secondaryColor: '#006233',
    accentColor: '#F59E0B',
    defaultActive: true,
    aliases: ['المغرب', 'مغرب', 'morocco', 'maroc', 'ma', '🇲🇦'],
  },
  {
    id: 'dz',
    name: 'الجزائر',
    code: 'DZ',
    primaryColor: '#006233',
    secondaryColor: '#FFFFFF',
    accentColor: '#D21034',
    defaultActive: true,
    aliases: ['الجزائر', 'جزائر', 'جزاير', 'الجزاير', 'algeria', 'algerie', 'dz', '🇩🇿'],
  },
  {
    id: 'eg',
    name: 'مصر',
    code: 'EG',
    primaryColor: '#CE1126',
    secondaryColor: '#FFFFFF',
    accentColor: '#D4AF37',
    defaultActive: true,
    aliases: ['مصر', 'egypt', 'misr', 'eg', '🇪🇬'],
  },
  {
    id: 'tn',
    name: 'تونس',
    code: 'TN',
    primaryColor: '#E70013',
    secondaryColor: '#FFFFFF',
    accentColor: '#F8FAFC',
    defaultActive: true,
    aliases: ['تونس', 'تنس', 'tunisia', 'tunisie', 'tn', '🇹🇳'],
  },
  {
    id: 'sa',
    name: 'السعودية',
    code: 'SA',
    primaryColor: '#006C35',
    secondaryColor: '#FFFFFF',
    accentColor: '#34D399',
    defaultActive: true,
    aliases: ['السعودية', 'سعودية', 'السعوديه', 'saudi', 'ksa', 'sa', '🇸🇦'],
  },
  {
    id: 'iq',
    name: 'العراق',
    code: 'IQ',
    primaryColor: '#CE1126',
    secondaryColor: '#111827',
    accentColor: '#007A3D',
    defaultActive: true,
    aliases: ['العراق', 'عراق', 'iraq', 'iq', '🇮🇶'],
  },
  {
    id: 'ae',
    name: 'الإمارات',
    code: 'AE',
    primaryColor: '#00732F',
    secondaryColor: '#FF0000',
    accentColor: '#FFFFFF',
    defaultActive: false,
    aliases: ['الإمارات', 'الامارات', 'امارات', 'uae', 'emirates', 'ae', '🇦🇪'],
  },
  {
    id: 'jo',
    name: 'الأردن',
    code: 'JO',
    primaryColor: '#007A3D',
    secondaryColor: '#CE1126',
    accentColor: '#FFFFFF',
    defaultActive: false,
    aliases: ['الأردن', 'الاردن', 'اردن', 'jordan', 'jo', '🇯🇴'],
  },
  {
    id: 'ps',
    name: 'فلسطين',
    code: 'PS',
    primaryColor: '#007A3D',
    secondaryColor: '#EE2A35',
    accentColor: '#FFFFFF',
    defaultActive: false,
    aliases: ['فلسطين', 'palestine', 'ps', '🇵🇸'],
  },
  {
    id: 'qa',
    name: 'قطر',
    code: 'QA',
    primaryColor: '#8A1538',
    secondaryColor: '#FFFFFF',
    accentColor: '#F43F5E',
    defaultActive: false,
    aliases: ['قطر', 'qatar', 'qa', '🇶🇦'],
  },
  {
    id: 'kw',
    name: 'الكويت',
    code: 'KW',
    primaryColor: '#007A3D',
    secondaryColor: '#CE1126',
    accentColor: '#FFFFFF',
    defaultActive: false,
    aliases: ['الكويت', 'كويت', 'kuwait', 'kw', '🇰🇼'],
  },
  {
    id: 'sy',
    name: 'سوريا',
    code: 'SY',
    primaryColor: '#007A3D',
    secondaryColor: '#CE1126',
    accentColor: '#FFFFFF',
    defaultActive: false,
    aliases: ['سوريا', 'syria', 'sy', '🇸🇾'],
  },
];

export const CUSTOM_PALETTES = [
  { primary: '#0EA5E9', secondary: '#FFFFFF', accent: '#38BDF8' },
  { primary: '#E11D48', secondary: '#FDE047', accent: '#FB7185' },
  { primary: '#D97706', secondary: '#0F172A', accent: '#FBBF24' },
  { primary: '#059669', secondary: '#FFFFFF', accent: '#34D399' },
  { primary: '#4F46E5', secondary: '#FFFFFF', accent: '#818CF8' },
];
