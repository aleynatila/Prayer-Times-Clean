import { getLocales } from 'react-native-localize';

/**
 * Detect the appropriate language based on user's location/locale
 * @returns {string} Language code ('ar', 'tr', or 'en')
 */
export const detectLanguage = () => {
  // Get device locale (e.g., 'en-US', 'tr-TR', 'ar-SA')
  const locales = getLocales();
  const deviceLocale = locales[0]?.languageTag || 'en';
  const languageCode = deviceLocale.split('-')[0].toLowerCase();

  // Map language codes to supported languages
  const languageMap = {
    ar: 'ar', // Arabic
    tr: 'tr', // Turkish
    en: 'en', // English
  };

  // Return mapped language or default to English
  return languageMap[languageCode] || 'en';
};

/**
 * Get language based on country code
 * Useful for location-based language selection
 * @param {string} countryCode - ISO country code (e.g., 'SA', 'TR', 'US')
 * @returns {string} Language code
 */
export const getLanguageByCountry = countryCode => {
  // Map countries to their primary languages
  const countryLanguageMap = {
    // Arabic-speaking countries
    SA: 'ar', // Saudi Arabia
    AE: 'ar', // UAE
    EG: 'ar', // Egypt
    IQ: 'ar', // Iraq
    JO: 'ar', // Jordan
    KW: 'ar', // Kuwait
    LB: 'ar', // Lebanon
    OM: 'ar', // Oman
    QA: 'ar', // Qatar
    SY: 'ar', // Syria
    YE: 'ar', // Yemen
    BH: 'ar', // Bahrain
    PS: 'ar', // Palestine
    MA: 'ar', // Morocco
    DZ: 'ar', // Algeria
    TN: 'ar', // Tunisia
    LY: 'ar', // Libya
    SD: 'ar', // Sudan
    MR: 'ar', // Mauritania

    // Turkish-speaking countries
    TR: 'tr', // Turkey
    CY: 'tr', // Cyprus (Northern)

    // English as fallback for other countries
  };

  return countryLanguageMap[countryCode?.toUpperCase()] || 'en';
};

/**
 * Get RTL (Right-to-Left) status for a language
 * @param {string} languageCode - Language code
 * @returns {boolean} True if language is RTL
 */
export const isRTL = languageCode => {
  const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
  return rtlLanguages.includes(languageCode);
};

/**
 * Get localized country name
 * @param {string} countryCode - ISO country code
 * @param {string} languageCode - Language code
 * @returns {string} Localized country name
 */
export const getCountryName = (countryCode, languageCode = 'en') => {
  const countryNames = {
    SA: { ar: 'السعودية', tr: 'Suudi Arabistan', en: 'Saudi Arabia' },
    TR: { ar: 'تركيا', tr: 'Türkiye', en: 'Turkey' },
    US: { ar: 'الولايات المتحدة', tr: 'Amerika', en: 'United States' },
    GB: { ar: 'المملكة المتحدة', tr: 'İngiltere', en: 'United Kingdom' },
    AE: { ar: 'الإمارات', tr: 'BAE', en: 'UAE' },
    EG: { ar: 'مصر', tr: 'Mısır', en: 'Egypt' },
    IQ: { ar: 'العراق', tr: 'Irak', en: 'Iraq' },
    JO: { ar: 'الأردن', tr: 'Ürdün', en: 'Jordan' },
    KW: { ar: 'الكويت', tr: 'Kuveyt', en: 'Kuwait' },
    LB: { ar: 'لبنان', tr: 'Lübnan', en: 'Lebanon' },
    OM: { ar: 'عمان', tr: 'Umman', en: 'Oman' },
    QA: { ar: 'قطر', tr: 'Katar', en: 'Qatar' },
    SY: { ar: 'سوريا', tr: 'Suriye', en: 'Syria' },
    YE: { ar: 'اليمن', tr: 'Yemen', en: 'Yemen' },
    BH: { ar: 'البحرين', tr: 'Bahreyn', en: 'Bahrain' },
    PS: { ar: 'فلسطين', tr: 'Filistin', en: 'Palestine' },
    MA: { ar: 'المغرب', tr: 'Fas', en: 'Morocco' },
    DZ: { ar: 'الجزائر', tr: 'Cezayir', en: 'Algeria' },
    TN: { ar: 'تونس', tr: 'Tunus', en: 'Tunisia' },
    LY: { ar: 'ليبيا', tr: 'Libya', en: 'Libya' },
    SD: { ar: 'السودان', tr: 'Sudan', en: 'Sudan' },
  };

  return countryNames[countryCode]?.[languageCode] || countryCode;
};
