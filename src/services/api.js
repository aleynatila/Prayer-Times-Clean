import axios from 'axios';
import {
  ALADHAN_API_BASE_URL,
  ALADHAN_CALCULATION_METHOD,
} from '../constants/constants';

/**
 * Fetch prayer times for a specific date and location
 * @param {number} latitude
 * @param {number} longitude
 * @param {Date} date
 * @returns {Promise<Object>} Prayer times data
 */
export const fetchPrayerTimes = async (
  latitude,
  longitude,
  date = new Date(),
) => {
  try {
    const timestamp = Math.floor(date.getTime() / 1000);
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const response = await axios.get(
      `${ALADHAN_API_BASE_URL}/timings/${timestamp}`,
      {
        params: {
          latitude,
          longitude,
          method: ALADHAN_CALCULATION_METHOD,
          // Ensure accurate local times regardless of device offsets
          timezonestring: timeZone,
        },
      },
    );

    if (response.data && response.data.code === 200) {
      return {
        success: true,
        data: response.data.data,
        timings: response.data.data.timings,
        date: response.data.data.date,
      };
    } else {
      throw new Error('Invalid API response');
    }
  } catch (error) {
    console.error('Error fetching prayer times:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch prayer times',
    };
  }
};

/**
 * Fetch prayer times by city name
 * @param {string} city
 * @param {string} country
 * @param {Date} date
 * @returns {Promise<Object>} Prayer times data
 */
export const fetchPrayerTimesByCity = async (
  city,
  country = 'Turkey',
  date = new Date(),
) => {
  try {
    const timestamp = Math.floor(date.getTime() / 1000);
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const response = await axios.get(
      `${ALADHAN_API_BASE_URL}/timingsByCity/${timestamp}`,
      {
        params: {
          city,
          country,
          method: ALADHAN_CALCULATION_METHOD,
          timezonestring: timeZone,
        },
      },
    );

    if (response.data && response.data.code === 200) {
      return {
        success: true,
        data: response.data.data,
        timings: response.data.data.timings,
        date: response.data.data.date,
      };
    } else {
      throw new Error('Invalid API response');
    }
  } catch (error) {
    console.error('Error fetching prayer times by city:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch prayer times',
    };
  }
};

/**
 * Get city name from coordinates using reverse geocoding
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<string>} City name
 */
export const getCityName = async (latitude, longitude) => {
  try {
    // Using OpenStreetMap Nominatim (free, no API key required)
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse`,
      {
        params: {
          lat: latitude,
          lon: longitude,
          format: 'json',
        },
        headers: {
          'User-Agent': 'PrayerTimesApp/1.0',
        },
      },
    );

    if (response.data && response.data.address) {
      return (
        response.data.address.city ||
        response.data.address.town ||
        response.data.address.village ||
        response.data.address.county ||
        'Unknown'
      );
    }

    return 'Unknown';
  } catch (error) {
    console.error('Error getting city name:', error);
    return 'Unknown';
  }
};

/**
 * Parse prayer times from API response
 * @param {Object} timings
 * @returns {Object} Formatted prayer times
 */
export const parsePrayerTimes = timings => {
  // Some APIs may append timezone abbreviations, ensure HH:MM format
  const takeTime = val =>
    val ? (val.match(/\b\d{1,2}:\d{2}\b/) || [val])[0] : '--:--';
  return {
    Fajr: takeTime(timings.Fajr),
    Sunrise: takeTime(timings.Sunrise),
    Dhuhr: takeTime(timings.Dhuhr),
    Asr: takeTime(timings.Asr),
    Maghrib: takeTime(timings.Maghrib),
    Isha: takeTime(timings.Isha),
  };
};
