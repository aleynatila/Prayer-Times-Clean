import { getLocales } from 'react-native-localize';
import {
  detectLanguage,
  getCountryName,
  getLanguageByCountry,
  isRTL,
} from '../../src/utils/languageDetector';

jest.mock('react-native-localize');

describe('Language Detector Utility', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('detectLanguage', () => {
    it('should detect Turkish language from locale', () => {
      getLocales.mockReturnValue([
        {
          countryCode: 'TR',
          languageTag: 'tr-TR',
          languageCode: 'tr',
          isRTL: false,
        },
      ]);

      const language = detectLanguage();

      expect(language).toBe('tr');
    });

    it('should detect Arabic language from locale', () => {
      getLocales.mockReturnValue([
        {
          countryCode: 'SA',
          languageTag: 'ar-SA',
          languageCode: 'ar',
          isRTL: true,
        },
      ]);

      const language = detectLanguage();

      expect(language).toBe('ar');
    });

    it('should detect English language from locale', () => {
      getLocales.mockReturnValue([
        {
          countryCode: 'US',
          languageTag: 'en-US',
          languageCode: 'en',
          isRTL: false,
        },
      ]);

      const language = detectLanguage();

      expect(language).toBe('en');
    });

    it('should default to English for unsupported languages', () => {
      getLocales.mockReturnValue([
        {
          countryCode: 'FR',
          languageTag: 'fr-FR',
          languageCode: 'fr',
          isRTL: false,
        },
      ]);

      const language = detectLanguage();

      expect(language).toBe('en');
    });

    it('should handle empty locale array', () => {
      getLocales.mockReturnValue([]);

      const language = detectLanguage();

      expect(language).toBe('en');
    });

    it('should handle missing languageTag', () => {
      getLocales.mockReturnValue([{}]);

      const language = detectLanguage();

      expect(language).toBe('en');
    });
  });

  describe('getLanguageByCountry', () => {
    it('should return Arabic for Saudi Arabia', () => {
      const language = getLanguageByCountry('SA');

      expect(language).toBe('ar');
    });

    it('should return Arabic for UAE', () => {
      const language = getLanguageByCountry('AE');

      expect(language).toBe('ar');
    });

    it('should return Arabic for Egypt', () => {
      const language = getLanguageByCountry('EG');

      expect(language).toBe('ar');
    });

    it('should return Turkish for Turkey', () => {
      const language = getLanguageByCountry('TR');

      expect(language).toBe('tr');
    });

    it('should return Turkish for Cyprus', () => {
      const language = getLanguageByCountry('CY');

      expect(language).toBe('tr');
    });

    it('should return English for United States', () => {
      const language = getLanguageByCountry('US');

      expect(language).toBe('en');
    });

    it('should return English for unsupported countries', () => {
      const language = getLanguageByCountry('DE');

      expect(language).toBe('en');
    });

    it('should handle lowercase country codes', () => {
      const language = getLanguageByCountry('sa');

      expect(language).toBe('ar');
    });

    it('should handle null country code', () => {
      const language = getLanguageByCountry(null);

      expect(language).toBe('en');
    });

    it('should handle undefined country code', () => {
      const language = getLanguageByCountry(undefined);

      expect(language).toBe('en');
    });

    it('should return Arabic for all Arab countries', () => {
      const arabCountries = [
        'SA',
        'AE',
        'EG',
        'IQ',
        'JO',
        'KW',
        'LB',
        'OM',
        'QA',
        'SY',
        'YE',
        'BH',
        'PS',
        'MA',
        'DZ',
        'TN',
        'LY',
        'SD',
        'MR',
      ];

      arabCountries.forEach(country => {
        expect(getLanguageByCountry(country)).toBe('ar');
      });
    });
  });

  describe('isRTL', () => {
    it('should return true for Arabic', () => {
      expect(isRTL('ar')).toBe(true);
    });

    it('should return true for Hebrew', () => {
      expect(isRTL('he')).toBe(true);
    });

    it('should return true for Persian', () => {
      expect(isRTL('fa')).toBe(true);
    });

    it('should return true for Urdu', () => {
      expect(isRTL('ur')).toBe(true);
    });

    it('should return false for English', () => {
      expect(isRTL('en')).toBe(false);
    });

    it('should return false for Turkish', () => {
      expect(isRTL('tr')).toBe(false);
    });

    it('should return false for French', () => {
      expect(isRTL('fr')).toBe(false);
    });
  });

  describe('getCountryName', () => {
    it('should return localized country name in English', () => {
      expect(getCountryName('SA', 'en')).toBe('Saudi Arabia');
      expect(getCountryName('TR', 'en')).toBe('Turkey');
      expect(getCountryName('US', 'en')).toBe('United States');
    });

    it('should return localized country name in Arabic', () => {
      expect(getCountryName('SA', 'ar')).toBe('السعودية');
      expect(getCountryName('TR', 'ar')).toBe('تركيا');
      expect(getCountryName('EG', 'ar')).toBe('مصر');
    });

    it('should return localized country name in Turkish', () => {
      expect(getCountryName('SA', 'tr')).toBe('Suudi Arabistan');
      expect(getCountryName('TR', 'tr')).toBe('Türkiye');
      expect(getCountryName('US', 'tr')).toBe('Amerika');
    });

    it('should default to English if language not provided', () => {
      expect(getCountryName('SA')).toBe('Saudi Arabia');
    });

    it('should return country code for unsupported countries', () => {
      expect(getCountryName('DE', 'en')).toBe('DE');
      expect(getCountryName('FR', 'ar')).toBe('FR');
    });

    it('should return country code for unsupported language', () => {
      expect(getCountryName('SA', 'es')).toBe('SA');
    });

    it('should handle all Arab countries', () => {
      const arabCountries = ['SA', 'AE', 'EG', 'IQ', 'JO'];

      arabCountries.forEach(country => {
        const name = getCountryName(country, 'ar');
        expect(name).toBeTruthy();
        expect(name).not.toBe(country);
      });
    });
  });
});
