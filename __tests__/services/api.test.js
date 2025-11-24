import axios from 'axios';
import {
  fetchPrayerTimes,
  fetchPrayerTimesByCity,
  getCityName,
  parsePrayerTimes,
} from '../../src/services/api';

jest.mock('axios');

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchPrayerTimes', () => {
    it('should fetch prayer times successfully for given coordinates', async () => {
      const mockResponse = {
        data: {
          code: 200,
          data: {
            timings: {
              Fajr: '05:30',
              Sunrise: '07:00',
              Dhuhr: '12:30',
              Asr: '15:45',
              Maghrib: '18:00',
              Isha: '19:30',
            },
            date: {
              readable: '01 Jan 2024',
              timestamp: '1704067200',
            },
          },
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchPrayerTimes(41.0082, 28.9784); // Istanbul coordinates

      expect(result.success).toBe(true);
      expect(result.timings).toBeDefined();
      expect(result.timings.Fajr).toBe('05:30');
      expect(axios.get).toHaveBeenCalledTimes(1);
    });

    it('should handle API errors gracefully', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));

      const result = await fetchPrayerTimes(41.0082, 28.9784);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should handle invalid API response', async () => {
      axios.get.mockResolvedValue({
        data: {
          code: 400,
        },
      });

      const result = await fetchPrayerTimes(41.0082, 28.9784);

      expect(result.success).toBe(false);
    });

    it('should work with custom date parameter', async () => {
      const mockResponse = {
        data: {
          code: 200,
          data: {
            timings: {
              Fajr: '05:30',
              Sunrise: '07:00',
              Dhuhr: '12:30',
              Asr: '15:45',
              Maghrib: '18:00',
              Isha: '19:30',
            },
          },
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const customDate = new Date('2024-06-15');
      await fetchPrayerTimes(41.0082, 28.9784, customDate);

      expect(axios.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({
            latitude: 41.0082,
            longitude: 28.9784,
          }),
        }),
      );
    });

    describe('High Latitude Edge Cases', () => {
      it('should handle Norway coordinates (high latitude)', async () => {
        const mockResponse = {
          data: {
            code: 200,
            data: {
              timings: {
                Fajr: '02:30',
                Sunrise: '04:00',
                Dhuhr: '13:00',
                Asr: '16:30',
                Maghrib: '22:00',
                Isha: '23:30',
              },
            },
          },
        };

        axios.get.mockResolvedValue(mockResponse);

        const result = await fetchPrayerTimes(69.6492, 18.9553); // Tromso, Norway

        expect(result.success).toBe(true);
        expect(result.timings).toBeDefined();
      });
    });

    describe('Leap Year Handling', () => {
      it('should handle February 29 on leap year', async () => {
        const mockResponse = {
          data: {
            code: 200,
            data: {
              timings: {
                Fajr: '05:30',
                Sunrise: '07:00',
                Dhuhr: '12:30',
                Asr: '15:45',
                Maghrib: '18:00',
                Isha: '19:30',
              },
            },
          },
        };

        axios.get.mockResolvedValue(mockResponse);

        const leapYearDate = new Date('2024-02-29');
        const result = await fetchPrayerTimes(41.0082, 28.9784, leapYearDate);

        expect(result.success).toBe(true);
      });
    });
  });

  describe('fetchPrayerTimesByCity', () => {
    it('should fetch prayer times by city name', async () => {
      const mockResponse = {
        data: {
          code: 200,
          data: {
            timings: {
              Fajr: '05:30',
              Sunrise: '07:00',
              Dhuhr: '12:30',
              Asr: '15:45',
              Maghrib: '18:00',
              Isha: '19:30',
            },
          },
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchPrayerTimesByCity('Istanbul', 'Turkey');

      expect(result.success).toBe(true);
      expect(result.timings).toBeDefined();
    });

    it('should handle city not found error', async () => {
      axios.get.mockRejectedValue(new Error('City not found'));

      const result = await fetchPrayerTimesByCity('NonExistentCity', 'Turkey');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getCityName', () => {
    it('should return city name from coordinates', async () => {
      const mockResponse = {
        data: {
          address: {
            city: 'Istanbul',
            country: 'Turkey',
          },
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const cityName = await getCityName(41.0082, 28.9784);

      expect(cityName).toBe('Istanbul');
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('nominatim.openstreetmap.org'),
        expect.any(Object),
      );
    });

    it('should fallback to town if city not available', async () => {
      const mockResponse = {
        data: {
          address: {
            town: 'Bodrum',
            country: 'Turkey',
          },
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const cityName = await getCityName(37.0344, 27.4305);

      expect(cityName).toBe('Bodrum');
    });

    it('should return Unknown on error', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));

      const cityName = await getCityName(41.0082, 28.9784);

      expect(cityName).toBe('Unknown');
    });

    it('should handle missing address data', async () => {
      axios.get.mockResolvedValue({
        data: {},
      });

      const cityName = await getCityName(41.0082, 28.9784);

      expect(cityName).toBe('Unknown');
    });
  });

  describe('parsePrayerTimes', () => {
    it('should parse prayer times correctly', () => {
      const timings = {
        Fajr: '05:30',
        Sunrise: '07:00',
        Dhuhr: '12:30',
        Asr: '15:45',
        Maghrib: '18:00',
        Isha: '19:30',
      };

      const parsed = parsePrayerTimes(timings);

      expect(parsed).toEqual({
        Fajr: '05:30',
        Sunrise: '07:00',
        Dhuhr: '12:30',
        Asr: '15:45',
        Maghrib: '18:00',
        Isha: '19:30',
      });
    });

    it('should handle times with timezone suffix', () => {
      const timings = {
        Fajr: '05:30 (EET)',
        Sunrise: '07:00 (EET)',
        Dhuhr: '12:30 (EET)',
        Asr: '15:45 (EET)',
        Maghrib: '18:00 (EET)',
        Isha: '19:30 (EET)',
      };

      const parsed = parsePrayerTimes(timings);

      expect(parsed.Fajr).toBe('05:30');
      expect(parsed.Dhuhr).toBe('12:30');
      expect(parsed.Maghrib).toBe('18:00');
    });

    it('should handle missing times gracefully', () => {
      const timings = {
        Fajr: '05:30',
        Sunrise: null,
        Dhuhr: undefined,
      };

      const parsed = parsePrayerTimes(timings);

      expect(parsed.Fajr).toBe('05:30');
      expect(parsed.Sunrise).toBe('--:--');
      expect(parsed.Dhuhr).toBe('--:--');
    });

    it('should handle single-digit hours', () => {
      const timings = {
        Fajr: '5:30',
        Sunrise: '7:00',
        Dhuhr: '12:30',
        Asr: '3:45',
        Maghrib: '6:00',
        Isha: '7:30',
      };

      const parsed = parsePrayerTimes(timings);

      expect(parsed.Fajr).toBe('5:30');
      expect(parsed.Asr).toBe('3:45');
    });
  });
});
