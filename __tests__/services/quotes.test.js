import AsyncStorage from '@react-native-async-storage/async-storage';
import quotesData from '../../src/data/quotes.json';
import {
  formatQuoteForSharing,
  getAllQuotes,
  getQuoteById,
  getQuoteOfDay,
  getQuotesByCategory,
  getRandomQuote,
  refreshQuote,
} from '../../src/services/quotes';

jest.mock('@react-native-async-storage/async-storage');

describe('Quotes Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.error = jest.fn();
  });

  describe('getQuoteOfDay', () => {
    it('should return stored quote if already shown today', async () => {
      const today = new Date().toDateString();
      const storedQuote = {
        id: 1,
        category: 'prayer',
        text: 'Test quote',
        source: 'Test source',
      };

      AsyncStorage.getItem.mockImplementation(key => {
        if (key === '@prayer_app:last_quote_date') return today;
        if (key === '@prayer_app:quote_of_day')
          return JSON.stringify(storedQuote);
        return null;
      });

      const result = await getQuoteOfDay('tr');

      expect(result).toEqual(storedQuote);
    });

    it('should generate new quote for new day', async () => {
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      AsyncStorage.getItem.mockImplementation(key => {
        if (key === '@prayer_app:last_quote_date') return yesterday;
        return null;
      });

      const result = await getQuoteOfDay('tr');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('text');
      expect(result).toHaveProperty('source');
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should save new quote to storage', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      await getQuoteOfDay('tr');

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@prayer_app:quote_of_day',
        expect.any(String),
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@prayer_app:last_quote_date',
        expect.any(String),
      );
    });

    it('should handle storage errors gracefully', async () => {
      AsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));

      const result = await getQuoteOfDay('tr');

      expect(result).toHaveProperty('text');
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('getRandomQuote', () => {
    it('should return a random Turkish quote', () => {
      const quote = getRandomQuote('tr');

      expect(quote).toHaveProperty('id');
      expect(quote).toHaveProperty('category');
      expect(quote).toHaveProperty('text');
      expect(quote).toHaveProperty('source');
    });

    it('should return English quote when requested', () => {
      const quote = getRandomQuote('en');

      expect(quote).toHaveProperty('text');
      expect(quote.text).toBeTruthy();
    });

    it('should fallback to English if language not available', () => {
      const quote = getRandomQuote('fr');

      expect(quote).toHaveProperty('text');
    });

    it('should return valid quote from quotes data', () => {
      const quote = getRandomQuote('tr');
      const foundQuote = quotesData.quotes.find(q => q.id === quote.id);

      expect(foundQuote).toBeDefined();
    });
  });

  describe('getAllQuotes', () => {
    it('should return all quotes in Turkish', () => {
      const quotes = getAllQuotes('tr');

      expect(Array.isArray(quotes)).toBe(true);
      expect(quotes.length).toBe(quotesData.quotes.length);
    });

    it('should filter quotes by category', () => {
      const category = 'prayer';
      const quotes = getAllQuotes('tr', category);

      quotes.forEach(quote => {
        expect(quote.category).toBe(category);
      });
    });

    it('should include all required fields', () => {
      const quotes = getAllQuotes('tr');
      const firstQuote = quotes[0];

      expect(firstQuote).toHaveProperty('id');
      expect(firstQuote).toHaveProperty('category');
      expect(firstQuote).toHaveProperty('text');
      expect(firstQuote).toHaveProperty('source');
    });

    it('should fallback to English when language not available', () => {
      const quotes = getAllQuotes('unknown-lang');

      expect(quotes.length).toBeGreaterThan(0);
      expect(quotes[0]).toHaveProperty('text');
    });
  });

  describe('getQuotesByCategory', () => {
    it('should return only quotes from specified category', () => {
      const category = 'prayer';
      const quotes = getQuotesByCategory(category, 'tr');

      quotes.forEach(quote => {
        expect(quote.category).toBe(category);
      });
    });

    it('should return empty array for non-existent category', () => {
      const quotes = getQuotesByCategory('non-existent', 'tr');

      expect(quotes).toEqual([]);
    });
  });

  describe('getQuoteById', () => {
    it('should return quote with specified ID', () => {
      const firstQuoteId = quotesData.quotes[0].id;
      const quote = getQuoteById(firstQuoteId, 'tr');

      expect(quote).toBeDefined();
      expect(quote.id).toBe(firstQuoteId);
    });

    it('should return null for non-existent ID', () => {
      const quote = getQuoteById(99999, 'tr');

      expect(quote).toBeNull();
    });

    it('should return quote in requested language', () => {
      const firstQuoteId = quotesData.quotes[0].id;
      const quote = getQuoteById(firstQuoteId, 'en');

      expect(quote).toBeDefined();
      expect(quote.text).toBeTruthy();
    });
  });

  describe('refreshQuote', () => {
    it('should generate and save a new quote', async () => {
      const quote = await refreshQuote('tr');

      expect(quote).toHaveProperty('text');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@prayer_app:quote_of_day',
        expect.any(String),
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@prayer_app:last_quote_date',
        expect.any(String),
      );
    });

    it('should handle storage errors during refresh', async () => {
      AsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));

      const quote = await refreshQuote('tr');

      expect(quote).toHaveProperty('text');
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('formatQuoteForSharing', () => {
    it('should format quote with text and source', () => {
      const quote = {
        text: 'Test quote text',
        source: 'Test source',
      };

      const formatted = formatQuoteForSharing(quote);

      expect(formatted).toContain(quote.text);
      expect(formatted).toContain(quote.source);
      expect(formatted).toContain('"');
      expect(formatted).toContain('—');
    });

    it('should format quote correctly for sharing', () => {
      const quote = {
        text: 'Beautiful quote',
        source: 'Quran 2:186',
      };

      const formatted = formatQuoteForSharing(quote);

      expect(formatted).toBe('"Beautiful quote"\n\n— Quran 2:186');
    });
  });
});
