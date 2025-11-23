import AsyncStorage from '@react-native-async-storage/async-storage';
import quotesData from '../data/quotes.json';

const STORAGE_KEY = '@prayer_app:quote_of_day';
const LAST_SHOWN_KEY = '@prayer_app:last_quote_date';

/**
 * Get Quote of the Day
 * Returns a random quote, but the same quote for the same day
 */
export const getQuoteOfDay = async (language = 'tr') => {
  try {
    const today = new Date().toDateString();
    const lastShown = await AsyncStorage.getItem(LAST_SHOWN_KEY);
    const storedQuote = await AsyncStorage.getItem(STORAGE_KEY);

    // If we have a quote for today, return it
    if (lastShown === today && storedQuote) {
      return JSON.parse(storedQuote);
    }

    // Otherwise, generate a new quote for today
    const quote = getRandomQuote(language);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    await AsyncStorage.setItem(LAST_SHOWN_KEY, today);

    return quote;
  } catch (error) {
    console.error('Error getting quote of day:', error);
    return getRandomQuote(language);
  }
};

/**
 * Get a random quote
 */
export const getRandomQuote = (language = 'tr') => {
  const randomIndex = Math.floor(Math.random() * quotesData.quotes.length);
  const quote = quotesData.quotes[randomIndex];
  
  // Fallback to English if language not available
  const lang = quote[language] ? language : 'en';
  
  return {
    id: quote.id,
    category: quote.category,
    text: quote[lang].text,
    source: quote[lang].source,
  };
};

/**
 * Get all quotes for browsing
 */
export const getAllQuotes = (language = 'tr', category = null) => {
  let quotes = quotesData.quotes;

  if (category) {
    quotes = quotes.filter(q => q.category === category);
  }

  return quotes.map(quote => {
    // Fallback to English if language not available
    const lang = quote[language] ? language : 'en';
    
    return {
      id: quote.id,
      category: quote.category,
      text: quote[lang].text,
      source: quote[lang].source,
    };
  });
};

/**
 * Get quotes by category
 */
export const getQuotesByCategory = (category, language = 'tr') => {
  return getAllQuotes(language, category);
};

/**
 * Get a specific quote by ID
 */
export const getQuoteById = (id, language = 'tr') => {
  const quote = quotesData.quotes.find(q => q.id === id);
  if (!quote) return null;

  // Fallback to English if language not available
  const lang = quote[language] ? language : 'en';

  return {
    id: quote.id,
    category: quote.category,
    text: quote[lang].text,
    source: quote[lang].source,
  };
};

/**
 * Refresh quote (get a new random quote)
 */
export const refreshQuote = async (language = 'tr') => {
  const quote = getRandomQuote(language);
  const today = new Date().toDateString();
  
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    await AsyncStorage.setItem(LAST_SHOWN_KEY, today);
  } catch (error) {
    console.error('Error refreshing quote:', error);
  }

  return quote;
};

/**
 * Share quote as text
 */
export const formatQuoteForSharing = (quote) => {
  return `"${quote.text}"\n\n— ${quote.source}`;
};
