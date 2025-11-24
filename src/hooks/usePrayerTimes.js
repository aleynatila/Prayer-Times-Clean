import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { useCallback, useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { PRAYER_ORDER, STORAGE_KEYS } from '../constants/constants';
import {
  fetchPrayerTimes,
  getCityName,
  parsePrayerTimes,
} from '../services/api';

/**
 * Custom hook for managing prayer times
 * Handles location, API calls, caching, and countdown logic
 */
export const usePrayerTimes = () => {
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [location, setLocation] = useState(null);
  const [cityName, setCityName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeUntilNext, setTimeUntilNext] = useState('');
  const [lastFetchDate, setLastFetchDate] = useState(null);

  /**
   * Request location permission and get current location
   */
  const requestLocation = useCallback(async () => {
    try {
      // Android için izin kontrolü
      if (Platform.OS === 'android') {
        // First check if we already have permission
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

        if (!hasPermission) {
          // Request foreground location permission first
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: 'Konum İzni',
              message:
                'Bu uygulama namaz vakitlerini göstermek için konumunuza ihtiyaç duyar.',
              buttonNeutral: 'Sonra Sor',
              buttonNegative: 'İptal',
              buttonPositive: 'Tamam',
            },
          );

          // Allow both GRANTED and limited background permission
          if (
            granted !== PermissionsAndroid.RESULTS.GRANTED &&
            granted !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
          ) {
            const errorMsg =
              'Konum izni verilmedi. Lütfen ayarlardan konum iznini açın.';
            setError(errorMsg);
            setLoading(false);
            return null;
          }

          // For Android 10+ (API 29+), request background location for "Allow all the time" option
          if (Platform.Version >= 29) {
            const hasBackgroundPermission = await PermissionsAndroid.check(
              PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
            );

            if (!hasBackgroundPermission) {
              // Request background location permission
              await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
                {
                  title: 'Arka Plan Konum İzni',
                  message:
                    'Uygulama kapalıyken de konum güncellemelerini almak için "Her zaman izin ver" seçeneğini seçebilirsiniz.',
                  buttonNeutral: 'Sonra Sor',
                  buttonNegative: 'İptal',
                  buttonPositive: 'Tamam',
                },
              );
            }
          }
        }
      }

      return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          async position => {
            const coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };

            // Save location to storage
            await AsyncStorage.setItem(
              STORAGE_KEYS.LOCATION,
              JSON.stringify(coords),
            );
            setLocation(coords);

            // Get city name
            try {
              const city = await getCityName(coords.latitude, coords.longitude);
              setCityName(city);
              await AsyncStorage.setItem(STORAGE_KEYS.CITY_NAME, city);
            } catch (err) {
              console.log('Could not get city name:', err);
              setCityName('Bilinmeyen Şehir');
            }

            resolve(coords);
          },
          err => {
            console.error('Error getting location:', err);

            // Check error code to provide specific message
            let errorMsg = 'Konum alınamadı.';

            if (err.code === 2) {
              // POSITION_UNAVAILABLE - Location services (GPS) are disabled on device
              errorMsg =
                "Cihazınızın GPS/Konum servisleri kapalı.\n\nAyarlar → Konum bölümünden GPS'i açın (izin farklı, GPS farklı bir ayardır).";
            } else if (err.code === 1) {
              // PERMISSION_DENIED
              errorMsg =
                'Konum izni verilmedi. Lütfen ayarlardan konum iznini açın.';
            } else if (err.code === 3) {
              // TIMEOUT
              errorMsg =
                'Konum bekleme süresi doldu.\n\nGPS sinyali zayıf. Lütfen:\n• Açık alana çıkın\n• Birkaç saniye bekleyin\n• Tekrar deneyin';
            } else {
              errorMsg =
                'Konum alınamadı. Lütfen konum servislerinin açık olduğundan emin olun.';
            }

            setError(errorMsg);
            setLoading(false);
            reject(err);
          },
          {
            enableHighAccuracy: true,
            timeout: 30000, // 30 saniye - daha uzun süre
            maximumAge: 5000, // 5 saniye - daha fresh konum
          },
        );
      });
    } catch (err) {
      console.error('Error requesting location:', err);
      const errorMsg =
        'Konum izni alınamadı. Lütfen ayarlardan konum iznini açın.';
      setError(errorMsg);
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Load cached prayer times from storage
   */
  const loadCachedData = useCallback(async () => {
    try {
      const cachedTimes = await AsyncStorage.getItem(STORAGE_KEYS.PRAYER_TIMES);
      const cachedLocation = await AsyncStorage.getItem(STORAGE_KEYS.LOCATION);
      const cachedCity = await AsyncStorage.getItem(STORAGE_KEYS.CITY_NAME);
      const cachedDate = await AsyncStorage.getItem(
        STORAGE_KEYS.LAST_FETCH_DATE,
      );

      if (cachedTimes) {
        setPrayerTimes(JSON.parse(cachedTimes));
      }
      if (cachedLocation) {
        setLocation(JSON.parse(cachedLocation));
      }
      if (cachedCity) {
        setCityName(cachedCity);
      }
      if (cachedDate) {
        setLastFetchDate(new Date(cachedDate));
      }
    } catch (err) {
      console.error('Error loading cached data:', err);
    }
  }, []);

  /**
   * Fetch fresh prayer times from API
   */
  const fetchTimes = useCallback(
    async (coords = location) => {
      if (!coords) {
        coords = await requestLocation();
        if (!coords) return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await fetchPrayerTimes(
          coords.latitude,
          coords.longitude,
        );

        if (result.success) {
          const times = parsePrayerTimes(result.timings);
          setPrayerTimes(times);

          // Cache the data
          await AsyncStorage.setItem(
            STORAGE_KEYS.PRAYER_TIMES,
            JSON.stringify(times),
          );
          await AsyncStorage.setItem(
            STORAGE_KEYS.LAST_FETCH_DATE,
            new Date().toISOString(),
          );
          setLastFetchDate(new Date());
        } else {
          setError(result.error);
        }
      } catch (err) {
        console.error('Error fetching prayer times:', err);
        setError(
          'Namaz vakitleri alınamadı. Lütfen internet bağlantınızı kontrol edin.',
        );
      } finally {
        setLoading(false);
      }
    },
    [location, requestLocation],
  );

  /**
   * Calculate next prayer and countdown
   */
  const calculateNextPrayer = useCallback(() => {
    if (!prayerTimes) return;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    let nextPrayerName = null;
    let nextPrayerTime = null;

    // Find next prayer
    for (const prayerName of PRAYER_ORDER) {
      // Skip Sunrise as it's not a prayer time
      if (prayerName === 'Sunrise') continue;

      const time = prayerTimes[prayerName];
      if (!time) continue;

      const [hours, minutes] = time.split(':').map(Number);
      const prayerMinutes = hours * 60 + minutes;

      if (prayerMinutes > currentTime) {
        nextPrayerName = prayerName;
        nextPrayerTime = prayerMinutes;
        break;
      }
    }

    // If no prayer found today, next prayer is Fajr tomorrow
    if (!nextPrayerName) {
      nextPrayerName = 'Fajr';
      const [hours, minutes] = prayerTimes.Fajr.split(':').map(Number);
      nextPrayerTime = hours * 60 + minutes + 24 * 60; // Add 24 hours
    }

    setNextPrayer(nextPrayerName);

    // Calculate time difference
    const diffMinutes = nextPrayerTime - currentTime;
    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;

    setTimeUntilNext(`${hours} saat ${mins} dakika`);
  }, [prayerTimes]);

  /**
   * Initialize: Load cached data and fetch fresh data if needed
   */
  useEffect(() => {
    const initialize = async () => {
      await loadCachedData();

      // Check if we need to fetch fresh data
      const cachedDate = await AsyncStorage.getItem(
        STORAGE_KEYS.LAST_FETCH_DATE,
      );
      const shouldFetch =
        !cachedDate || new Date() - new Date(cachedDate) > 24 * 60 * 60 * 1000; // 24 hours

      if (shouldFetch) {
        await fetchTimes();
      } else {
        setLoading(false);
      }
    };

    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Refresh at local midnight to keep times accurate across days/timezone changes
   */
  useEffect(() => {
    const now = new Date();
    const next = new Date(now);
    // Schedule a small offset after midnight to avoid DST edge cases
    next.setHours(0, 5, 0, 0);
    if (next <= now) {
      next.setDate(next.getDate() + 1);
    }
    const timeout = next.getTime() - now.getTime();
    const id = setTimeout(() => {
      fetchTimes();
    }, timeout);
    return () => clearTimeout(id);
  }, [fetchTimes]);

  /**
   * Update countdown every minute
   */
  useEffect(() => {
    if (prayerTimes) {
      calculateNextPrayer();
      const interval = setInterval(calculateNextPrayer, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [prayerTimes, calculateNextPrayer]);

  /**
   * Refresh prayer times manually
   */
  const refresh = useCallback(async () => {
    await fetchTimes();
  }, [fetchTimes]);

  return {
    prayerTimes,
    location,
    cityName,
    loading,
    error,
    nextPrayer,
    timeUntilNext,
    lastFetchDate,
    refresh,
    requestLocation,
  };
};
