// Add any language here in one line — the rest of the app picks it up automatically.
export const LANGUAGES = [
  {
    code: 'en',  name: 'English',   nativeName: 'English',    flag: '🇬🇧',
    bcp47: 'en-US', rtl: false,
    apiName: 'English',
    statusLabels: {
      may_qualify: 'May qualify',
      likely_not:  'Likely not eligible',
      needs_info:  'More information needed',
    },
  },
  {
    code: 'hi',  name: 'Hindi',     nativeName: 'हिन्दी',     flag: '🇮🇳',
    bcp47: 'hi-IN', rtl: false,
    apiName: 'Hindi',
    statusLabels: {
      may_qualify: 'योग्य हो सकते हैं',
      likely_not:  'योग्य नहीं लगते',
      needs_info:  'और जानकारी चाहिए',
    },
  },
  {
    code: 'ur',  name: 'Urdu',      nativeName: 'اردو',       flag: '🇵🇰',
    bcp47: 'ur-PK', rtl: true,
    apiName: 'Urdu',
    statusLabels: {
      may_qualify: 'اہل ہو سکتے ہیں',
      likely_not:  'اہل نہیں لگتے',
      needs_info:  'مزید معلومات درکار ہے',
    },
  },
  {
    code: 'bn',  name: 'Bengali',   nativeName: 'বাংলা',      flag: '🇧🇩',
    bcp47: 'bn-BD', rtl: false,
    apiName: 'Bengali',
    statusLabels: {
      may_qualify: 'যোগ্য হতে পারেন',
      likely_not:  'যোগ্য নন মনে হচ্ছে',
      needs_info:  'আরও তথ্য দরকার',
    },
  },
  {
    code: 'ml',  name: 'Malayalam', nativeName: 'മലയാളം',    flag: '🇮🇳',
    bcp47: 'ml-IN', rtl: false,
    apiName: 'Malayalam',
    statusLabels: {
      may_qualify: 'അർഹത ഉണ്ടാകാം',
      likely_not:  'അർഹത ഉണ്ടാകില്ല',
      needs_info:  'കൂടുതൽ വിവരം വേണം',
    },
  },
  {
    code: 'ta',  name: 'Tamil',     nativeName: 'தமிழ்',      flag: '🇮🇳',
    bcp47: 'ta-IN', rtl: false,
    apiName: 'Tamil',
    statusLabels: {
      may_qualify: 'தகுதி இருக்கலாம்',
      likely_not:  'தகுதி இல்லை',
      needs_info:  'கூடுதல் தகவல் தேவை',
    },
  },
  {
    code: 'ne',  name: 'Nepali',    nativeName: 'नेपाली',     flag: '🇳🇵',
    bcp47: 'ne-NP', rtl: false,
    apiName: 'Nepali',
    statusLabels: {
      may_qualify: 'योग्य हुन सक्छ',
      likely_not:  'योग्य छैन लाग्छ',
      needs_info:  'थप जानकारी चाहिन्छ',
    },
  },
  {
    code: 'tl',  name: 'Tagalog',   nativeName: 'Tagalog',   flag: '🇵🇭',
    bcp47: 'fil-PH', rtl: false,
    apiName: 'Filipino (Tagalog)',
    statusLabels: {
      may_qualify: 'Maaaring kwalipikado',
      likely_not:  'Malamang hindi kwalipikado',
      needs_info:  'Kailangan ng karagdagang impormasyon',
    },
  },
  {
    code: 'si',  name: 'Sinhala',   nativeName: 'සිංහල',     flag: '🇱🇰',
    bcp47: 'si-LK', rtl: false,
    apiName: 'Sinhala',
    statusLabels: {
      may_qualify: 'සුදුසු විය හැක',
      likely_not:  'සුදුසු නොවේ',
      needs_info:  'තවත් තොරතුරු අවශ්‍යයි',
    },
  },
  {
    code: 'ar',  name: 'Arabic',    nativeName: 'العربية',   flag: '🇦🇪',
    bcp47: 'ar-AE', rtl: true,
    apiName: 'Arabic',
    statusLabels: {
      may_qualify: 'قد تكون مؤهلاً',
      likely_not:  'على الأرجح غير مؤهل',
      needs_info:  'تحتاج معلومات أكثر',
    },
  },
];

export const DEFAULT_LANG = 'en';
export function getLang(code) {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}
