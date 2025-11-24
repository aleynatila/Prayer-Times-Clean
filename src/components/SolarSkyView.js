import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

/**
 * SolarSkyView - Dynamic Sky Background with Moving Sun
 *
 * Features:
 * - Time-based gradient backgrounds (morning, day, evening, night)
 * - Animated sun that moves across the sky based on current time
 * - Twinkling stars at night
 * - Smooth transitions every minute
 * - Mobile-optimized and minimal design
 *
 * Props:
 * @param {number} latitude - Latitude for future solar calculations (optional)
 * @param {number} longitude - Longitude for future solar calculations (optional)
 * @param {boolean} showTime - Display current time at bottom center (default: false)
 * @param {object} style - Additional styles for the container
 */
const SolarSkyView = ({ latitude, longitude, showTime = false, style }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const sunPosition = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const sunOpacity = useRef(new Animated.Value(1)).current;
  const [stars, setStars] = useState([]);
  const gradientOpacity = useRef(new Animated.Value(1)).current;

  // Generate random stars for night time
  useEffect(() => {
    const generatedStars = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * (height * 0.6), // Stars in upper 60% of screen
      size: Math.random() * 2 + 1,
      opacity: new Animated.Value(Math.random()),
      duration: Math.random() * 2000 + 1500, // Random twinkle speed
    }));
    setStars(generatedStars);
  }, []);

  // Animate stars twinkling
  useEffect(() => {
    stars.forEach(star => {
      const twinkle = () => {
        Animated.sequence([
          Animated.timing(star.opacity, {
            toValue: Math.random() * 0.5 + 0.3,
            duration: star.duration,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(star.opacity, {
            toValue: Math.random() * 0.3 + 0.1,
            duration: star.duration,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]).start(() => twinkle());
      };
      twinkle();
    });
  }, [stars]);

  // Calculate sun position based on time
  const calculateSunPosition = time => {
    const hours = time.getHours();
    const minutes = time.getMinutes();
    const totalMinutes = hours * 60 + minutes;

    // Sunrise at 6 AM (360 min), Sunset at 6 PM (1080 min)
    const sunrise = 6 * 60; // 6 AM
    const sunset = 18 * 60; // 6 PM
    const noon = 12 * 60; // 12 PM

    let x = 0;
    let y = 0;
    let opacity = 1;

    if (totalMinutes >= sunrise && totalMinutes <= sunset) {
      // Daytime - sun is visible
      // X position: progress from left (sunrise) to right (sunset)
      const dayProgress = (totalMinutes - sunrise) / (sunset - sunrise);
      x = dayProgress * (width - 80) + 40; // 40px margin on each side

      // Y position: parabolic arc (low at sunrise/sunset, high at noon)
      // Using quadratic formula for smooth arc
      const heightProgress = -Math.pow((dayProgress - 0.5) * 2, 2) + 1;
      y = height * 0.7 - heightProgress * height * 0.5; // Peak at 20% from top

      opacity = 1;
    } else {
      // Nighttime - hide sun
      opacity = 0;

      if (totalMinutes < sunrise) {
        // Before sunrise - position sun at sunrise location
        x = 40;
        y = height * 0.7;
      } else {
        // After sunset - position sun at sunset location
        x = width - 80;
        y = height * 0.7;
      }
    }

    return { x, y, opacity };
  };

  // Update sun position with smooth animation
  const updateSunPosition = time => {
    const { x, y, opacity } = calculateSunPosition(time);

    Animated.parallel([
      Animated.timing(sunPosition, {
        toValue: { x, y },
        duration: 1000, // 1 second smooth transition
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(sunOpacity, {
        toValue: opacity,
        duration: 1000,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  };

  // Update time every minute
  useEffect(() => {
    // Initial position
    updateSunPosition(currentTime);

    // Update every minute
    const interval = setInterval(() => {
      const newTime = new Date();
      setCurrentTime(newTime);
      updateSunPosition(newTime);
    }, 60000); // 60 seconds

    return () => clearInterval(interval);
  }, [currentTime, updateSunPosition]);

  // Get sky gradient colors based on time of day
  const getSkyGradient = () => {
    const hours = currentTime.getHours();

    if (hours >= 5 && hours < 9) {
      // Morning (5:00-9:00) - Soft pink and light orange
      return ['#FFB6C1', '#FFD4A3', '#FFF4E0', '#E0F7FA'];
    } else if (hours >= 9 && hours < 17) {
      // Day (9:00-17:00) - Bright blue and light yellow
      return ['#4A90E2', '#87CEEB', '#B0E2FF', '#FFF9E0'];
    } else if (hours >= 17 && hours < 20) {
      // Evening (17:00-20:00) - Orange and purple tones
      return ['#FF6B35', '#FF8C42', '#9B59B6', '#3D3D6B'];
    } else {
      // Night (20:00-5:00) - Dark blue with stars
      return ['#0A1128', '#1C2951', '#2E4057', '#3D5A80'];
    }
  };

  // Check if it's nighttime for stars
  const isNightTime = () => {
    const hours = currentTime.getHours();
    return hours >= 20 || hours < 5;
  };

  // Format time for display
  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={[styles.container, style]}>
      {/* Sky Gradient Background */}
      <Animated.View style={{ flex: 1, opacity: gradientOpacity }}>
        <LinearGradient
          colors={getSkyGradient()}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>

      {/* Stars (visible only at night) */}
      {isNightTime() &&
        stars.map(star => (
          <Animated.View
            key={star.id}
            style={[
              styles.star,
              {
                left: star.x,
                top: star.y,
                width: star.size,
                height: star.size,
                opacity: star.opacity,
              },
            ]}
          />
        ))}

      {/* Sun */}
      <Animated.View
        style={[
          styles.sunContainer,
          {
            opacity: sunOpacity,
            transform: [
              { translateX: sunPosition.x },
              { translateY: sunPosition.y },
            ],
          },
        ]}
      >
        {/* Sun glow effect */}
        <View style={styles.sunGlow} />

        {/* Sun core */}
        <LinearGradient
          colors={['#FFF9E0', '#FFD700', '#FFA500']}
          style={styles.sun}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Time Display (optional) */}
      {showTime && (
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime()}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  sunContainer: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFD700',
    opacity: 0.3,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 30px 15px rgba(255, 165, 0, 0.8)',
        }
      : {
          shadowColor: '#FFA500',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 30,
        }),
  },
  sun: {
    width: 60,
    height: 60,
    borderRadius: 30,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 15px 8px rgba(255, 165, 0, 0.6)',
        }
      : {
          shadowColor: '#FFA500',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.6,
          shadowRadius: 15,
          elevation: 10,
        }),
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 50,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 2px 1px rgba(255, 255, 255, 0.8)',
        }
      : {
          shadowColor: '#FFFFFF',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 2,
        }),
  },
  timeContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#FFFFFF',
    ...(Platform.OS === 'web'
      ? {
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
        }
      : {
          textShadowColor: 'rgba(0, 0, 0, 0.3)',
          textShadowOffset: { width: 0, height: 2 },
          textShadowRadius: 4,
        }),
    letterSpacing: 1,
  },
});

export default SolarSkyView;
