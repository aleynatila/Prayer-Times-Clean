import Geolocation from '@react-native-community/geolocation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { magnetometer } from 'react-native-sensors';
import {
  KAABA_LATITUDE,
  KAABA_LONGITUDE,
  SENSOR_CONFIG,
} from '../constants/constants';

/**
 * Custom hook for calculating Qibla direction
 * Uses device magnetometer and current location
 */
export const useQiblaDirection = () => {
  const [qiblaDirection, setQiblaDirection] = useState(0);
  const [heading, setHeading] = useState(0);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [isCalibrating, setIsCalibrating] = useState(true);
  const [error, setError] = useState(null);

  const subscription = useRef(null);
  const smoothedHeading = useRef(0);
  const headingBuffer = useRef([]); // Buffer for additional smoothing
  const BUFFER_SIZE = 5; // Average last 5 readings
  const lastReportedHeading = useRef(0); // Last heading we reported
  const HEADING_THRESHOLD = 1; // Only update if change > 1 degree

  /**
   * Calculate bearing from current location to Kaaba
   */
  const calculateQiblaBearing = useCallback((userLat, userLon) => {
    const toRadians = degrees => degrees * (Math.PI / 180);
    const toDegrees = radians => radians * (180 / Math.PI);

    const lat1 = toRadians(userLat);
    const lon1 = toRadians(userLon);
    const lat2 = toRadians(KAABA_LATITUDE);
    const lon2 = toRadians(KAABA_LONGITUDE);

    const dLon = lon2 - lon1;

    const y = Math.sin(dLon) * Math.cos(lat2);
    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

    let bearing = toDegrees(Math.atan2(y, x));
    bearing = (bearing + 360) % 360; // Normalize to 0-360

    return bearing;
  }, []);

  /**
   * Calculate distance to Kaaba in kilometers
   */
  const calculateDistance = useCallback((userLat, userLon) => {
    const toRadians = degrees => degrees * (Math.PI / 180);
    const R = 6371; // Earth's radius in km

    const dLat = toRadians(KAABA_LATITUDE - userLat);
    const dLon = toRadians(KAABA_LONGITUDE - userLon);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(userLat)) *
        Math.cos(toRadians(KAABA_LATITUDE)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceInKm = R * c;

    return Math.round(distanceInKm);
  }, []);

  /**
   * Get current location and calculate Qibla bearing
   */
  const getLocation = useCallback(async () => {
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
          );

          // Allow both GRANTED and limited background permission
          if (
            granted !== PermissionsAndroid.RESULTS.GRANTED &&
            granted !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
          ) {
            setError(
              'Konum izni verilmedi. Lütfen ayarlardan konum iznini açın.',
            );
            return;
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

      Geolocation.getCurrentPosition(
        position => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          setLocation(coords);

          // Calculate Qibla direction from current location
          const bearing = calculateQiblaBearing(
            coords.latitude,
            coords.longitude,
          );
          setQiblaDirection(bearing);

          // Calculate distance to Makkah
          const dist = calculateDistance(coords.latitude, coords.longitude);
          setDistance(dist);

          setError(null);
        },
        err => {
          console.error('Error getting location:', err);

          // Check error code to provide specific message
          let errorMsg = 'Konum alınamadı.';

          if (err.code === 2) {
            // POSITION_UNAVAILABLE - Location services (GPS) are disabled on device
            errorMsg =
              "Cihazınızın GPS/Konum servisleri kapalı.\n\nAyarlar → Konum bölümünden GPS'i açın.";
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
        },
        {
          enableHighAccuracy: true,
          timeout: 30000, // 30 saniye - daha uzun süre
          maximumAge: 5000, // 5 saniye - daha fresh konum
        },
      );
    } catch (err) {
      console.error('Error requesting location:', err);
      setError('Konum izni alınamadı. Lütfen ayarlardan konum iznini açın.');
    }
  }, [calculateQiblaBearing, calculateDistance]);

  /**
   * Apply exponential smoothing to heading for smoother rotation
   * Plus moving average filter for extra stability
   */
  const smoothHeading = useCallback(newHeading => {
    // Add to buffer
    headingBuffer.current.push(newHeading);
    if (headingBuffer.current.length > BUFFER_SIZE) {
      headingBuffer.current.shift();
    }

    // Calculate moving average
    const avgHeading =
      headingBuffer.current.reduce((sum, h) => sum + h, 0) /
      headingBuffer.current.length;

    // Apply exponential smoothing on top of moving average
    const alpha = SENSOR_CONFIG.smoothingFactor;
    smoothedHeading.current =
      alpha * avgHeading + (1 - alpha) * smoothedHeading.current;

    return smoothedHeading.current;
  }, []);

  /**
   * Check if magnetometer sensor is available
   */
  const checkMagnetometerAvailability = useCallback(async () => {
    try {
      let isSubscribed = true;

      // Try to create a test subscription
      const testSubscription = magnetometer.subscribe(
        () => {
          // Sensor is available
          if (isSubscribed) {
            isSubscribed = false;
            testSubscription.unsubscribe();
          }
          return true;
        },
        err => {
          // Sensor error
          console.error('Magnetometer check error:', err);
          if (isSubscribed) {
            isSubscribed = false;
            testSubscription.unsubscribe();
          }
          setError(
            'Manyetometre sensörü bulunamadı.\n\nCihazınızda pusula sensörü bulunmuyor veya çalışmıyor. Kıble yönü özelliği sadece konum bilgisiyle çalışacak.',
          );
          setIsCalibrating(false);
          return false;
        },
      );

      // Timeout check - if no callback within 2 seconds, sensor might not exist
      setTimeout(() => {
        if (isSubscribed && testSubscription) {
          isSubscribed = false;
          testSubscription.unsubscribe();
          setError(
            'Manyetometre sensörü bulunamadı.\n\nCihazınızda pusula sensörü bulunmuyor. Kıble yönü özelliği sadece konum bilgisiyle çalışacak.',
          );
          setIsCalibrating(false);
        }
      }, 2000);

      return true;
    } catch (err) {
      console.error('Magnetometer availability check failed:', err);
      setError(
        'Manyetometre sensörü desteklenmiyor.\n\nCihazınız pusula sensörü özelliğini desteklemiyor. Kıble yönü gösterilemeyecek.',
      );
      setIsCalibrating(false);
      return false;
    }
  }, []);

  /**
   * Start magnetometer sensor with optimized throttling
   */
  const startSensor = useCallback(async () => {
    try {
      // First check if sensor is available
      const isAvailable = await checkMagnetometerAvailability();
      if (!isAvailable) {
        return;
      }

      // Throttle mechanism - limit updates to 30 FPS max (every ~33ms)
      let lastUpdateTime = 0;
      const THROTTLE_MS = 33; // ~30 FPS for smooth animation without overload

      let frameCount = 0;
      const CALIBRATION_FRAMES = 60; // ~2 seconds at 30 FPS

      // Subscribe to magnetometer updates
      subscription.current = magnetometer.subscribe(
        ({ x, y, z }) => {
          const now = Date.now();

          // Throttle: skip if too soon since last update
          if (now - lastUpdateTime < THROTTLE_MS) {
            return;
          }
          lastUpdateTime = now;

          // Calculate heading from magnetometer data
          let angle = Math.atan2(y, x) * (180 / Math.PI);
          angle = (angle + 360) % 360;

          // Smooth the heading with buffer and exponential smoothing
          const smoothed = smoothHeading(angle);

          // Only update if change is significant (reduces jitter and unnecessary renders)
          const diff = Math.abs(smoothed - lastReportedHeading.current);

          // Handle circular difference (e.g., 359° to 1° should be 2°, not 358°)
          const circularDiff = Math.min(diff, 360 - diff);

          if (circularDiff > HEADING_THRESHOLD) {
            lastReportedHeading.current = smoothed;
            setHeading(smoothed);
          }

          // Calibration countdown
          frameCount++;
          if (frameCount >= CALIBRATION_FRAMES && isCalibrating) {
            setIsCalibrating(false);
          }
        },
        err => {
          console.error('Magnetometer error:', err);
          setError(
            'Pusula sensörü hatası.\n\nManyetometre sensörü çalışmıyor. Lütfen cihazınızı manyetik alanlardan uzak tutun ve tekrar deneyin.',
          );
          setIsCalibrating(false);
        },
      );
    } catch (err) {
      console.error('Error starting magnetometer:', err);
      setError(
        'Pusula sensörü başlatılamadı.\n\nCihazınız manyetometre sensörünü desteklemiyor olabilir.',
      );
      setIsCalibrating(false);
    }
  }, [smoothHeading, checkMagnetometerAvailability, isCalibrating]);

  /**
   * Stop magnetometer sensor
   */
  const stopSensor = useCallback(() => {
    if (subscription.current) {
      subscription.current.unsubscribe();
      subscription.current = null;
    }
  }, []);

  /**
   * Initialize - get location and start sensor
   */
  useEffect(() => {
    getLocation();
    startSensor();

    // Cleanup on unmount
    return () => {
      stopSensor();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Calculate the angle difference between heading and Qibla
   * This is the angle the arrow should point
   */
  const qiblaAngle = (qiblaDirection - heading + 360) % 360;

  return {
    qiblaAngle,
    heading,
    qiblaDirection,
    distance,
    location,
    isCalibrating,
    error,
    refresh: getLocation,
  };
};
