import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from 'react-native-paper';
import Svg, { Circle, Line, Path } from 'react-native-svg';

/**
 * QiblaCompass Component
 * Modern spiritual compass design with real-time feedback
 */
const QiblaCompass = ({
  qiblaAngle,
  heading,
  isCalibrating,
  isAligned,
  theme,
  isDark,
}) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const colors = theme.colors;
  const previousAngle = useRef(0);

  useEffect(() => {
    // Calculate shortest rotation path to avoid full 360° spins
    let targetAngle = qiblaAngle;
    const currentAngle = previousAngle.current;

    // Calculate the difference
    let diff = targetAngle - currentAngle;

    // Normalize difference to -180 to 180 range (shortest path)
    if (diff > 180) {
      diff -= 360;
    } else if (diff < -180) {
      diff += 360;
    }

    // Apply the shortest path rotation
    const newAngle = currentAngle + diff;

    Animated.timing(rotateAnim, {
      toValue: newAngle,
      duration: 150,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    previousAngle.current = newAngle;
  }, [qiblaAngle, rotateAnim]);

  useEffect(() => {
    // Pulse animation for arrow
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1200,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ).start();

    // Glow animation (uses opacity, can't use native driver)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false, // Keep false - animating opacity
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false, // Keep false - animating opacity
        }),
      ]),
    ).start();
  }, [glowAnim, pulseAnim]);

  const rotation = rotateAnim.interpolate({
    inputRange: [-360, 0, 360, 720],
    outputRange: ['-360deg', '0deg', '360deg', '720deg'],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const glowScale = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  // Color scheme - enhanced for alignment feedback
  const compassBorder = isAligned ? '#4CAF50' : isDark ? '#C1A45A' : '#B8944A';
  const compassGlow = isAligned
    ? isDark
      ? 'rgba(76, 175, 80, 0.4)'
      : 'rgba(76, 175, 80, 0.6)'
    : isDark
    ? 'rgba(193, 164, 90, 0.3)'
    : 'rgba(184, 148, 74, 0.25)';
  const markerColor = isDark
    ? 'rgba(244, 240, 230, 0.4)'
    : 'rgba(139, 115, 85, 0.5)';
  const cardinalColor = isDark ? '#C1A45A' : '#A67F3D';
  const arrowColor = isAligned ? '#4CAF50' : isDark ? '#FFD700' : '#C1A45A';
  const arrowGlow = isAligned
    ? isDark
      ? '#66BB6A'
      : '#4CAF50'
    : isDark
    ? '#FFD700'
    : '#FFA500';

  return (
    <View style={styles.container}>
      {/* Container for compass and rings */}
      <View style={styles.compassWrapper}>
        {/* Animated outer glow rings */}
        <Animated.View
          style={[
            styles.glowRing,
            styles.glowRing1,
            {
              borderColor: compassGlow,
              shadowColor: compassBorder,
              opacity:
                isAligned && !isDark
                  ? Animated.multiply(glowOpacity, 1.5)
                  : glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.glowRing,
            styles.glowRing2,
            {
              borderColor: compassGlow,
              shadowColor: compassBorder,
              opacity:
                isAligned && !isDark
                  ? glowOpacity
                  : Animated.divide(glowOpacity, 2),
            },
          ]}
        />

        {/* Main Compass with gradient background */}
        <LinearGradient
          colors={
            isDark
              ? [
                  'rgba(30, 35, 49, 0.8)',
                  'rgba(45, 52, 70, 0.6)',
                  'rgba(30, 35, 49, 0.8)',
                ]
              : [
                  'rgba(255, 255, 255, 0.7)',
                  'rgba(252, 248, 240, 0.5)',
                  'rgba(255, 255, 255, 0.7)',
                ]
          }
          style={[styles.compass, { borderColor: compassBorder }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Inner shadow circle */}
          <View
            style={[
              styles.innerCircle,
              {
                borderColor: compassGlow,
              },
            ]}
          />

          {/* Degree Markers with enhanced visibility */}
          <Svg width="240" height="240" style={styles.svg}>
            {/* Outer circle */}
            <Circle
              cx="120"
              cy="120"
              r="115"
              stroke={compassBorder}
              strokeWidth="2"
              fill="none"
              opacity="0.8"
            />

            {/* Inner decorative circle */}
            <Circle
              cx="120"
              cy="120"
              r="85"
              stroke={markerColor}
              strokeWidth="1.5"
              fill="none"
              opacity="0.5"
              strokeDasharray="4,4"
            />

            {/* Degree markers - simplified */}
            {[...Array(36)].map((_, i) => {
              const angle = i * 10;
              const isMajor = angle % 30 === 0;

              const length = isMajor ? 15 : 8;
              const strokeWidth = isMajor ? 2.5 : 1.5;
              const opacity = isMajor ? 0.8 : 0.4;
              const color = isMajor ? cardinalColor : markerColor;

              const x1 = 120 + 115 * Math.sin((angle * Math.PI) / 180);
              const y1 = 120 - 115 * Math.cos((angle * Math.PI) / 180);
              const x2 =
                120 + (115 - length) * Math.sin((angle * Math.PI) / 180);
              const y2 =
                120 - (115 - length) * Math.cos((angle * Math.PI) / 180);

              return (
                <Line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth={strokeWidth}
                  opacity={opacity}
                />
              );
            })}
          </Svg>

          {/* Qibla Arrow with enhanced glow effect */}
          <Animated.View
            style={[
              styles.arrowContainer,
              {
                transform: [{ rotate: rotation }, { scale: pulseAnim }],
              },
            ]}
          >
            {/* Multi-layer arrow glow */}
            <Animated.View
              style={[
                styles.arrowGlow,
                styles.arrowGlow1,
                {
                  shadowColor: arrowGlow,
                  backgroundColor:
                    isAligned && !isDark ? `${arrowGlow}50` : `${arrowGlow}30`,
                  opacity:
                    isAligned && !isDark
                      ? Animated.multiply(glowOpacity, 1.3)
                      : glowOpacity,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.arrowGlow,
                styles.arrowGlow2,
                {
                  shadowColor: arrowGlow,
                  backgroundColor:
                    isAligned && !isDark ? `${arrowGlow}40` : `${arrowGlow}20`,
                  opacity:
                    isAligned && !isDark
                      ? glowOpacity
                      : Animated.multiply(glowOpacity, 0.7),
                },
              ]}
            />

            <Svg width="90" height="90" style={styles.arrow}>
              {/* Arrow shadow for depth */}
              <Path
                d="M45 12 L52 73 L45 66 L38 73 Z"
                fill="rgba(0, 0, 0, 0.25)"
              />
              {/* Main arrow body */}
              <Path
                d="M45 10 L52 72 L45 65 L38 72 Z"
                fill={arrowColor}
                stroke={isDark ? '#FFF' : '#FFFFFF'}
                strokeWidth="2.5"
              />
              {/* Arrow tip highlight */}
              <Path
                d="M45 10 L48 28 L45 26 L42 28 Z"
                fill={arrowGlow}
                opacity="0.9"
              />
              {/* Decorative side accents */}
              <Path
                d="M45 35 L48 50 L45 48 Z"
                fill={isDark ? '#FFE55C' : '#FFD700'}
                opacity="0.6"
              />
              <Path
                d="M45 35 L42 50 L45 48 Z"
                fill={isDark ? '#FFE55C' : '#FFD700'}
                opacity="0.6"
              />
              {/* Center circle with gradient effect */}
              <Circle
                cx="45"
                cy="45"
                r="9"
                fill={isDark ? '#1E2331' : '#FFFFFF'}
                stroke={arrowColor}
                strokeWidth="3"
              />
              <Circle cx="45" cy="45" r="5" fill={arrowColor} />
              <Circle cx="45" cy="45" r="2" fill={arrowGlow} />
            </Svg>
          </Animated.View>

          {/* Center decorative dot */}
          <View
            style={[
              styles.centerDot,
              {
                backgroundColor: arrowColor,
                shadowColor: arrowGlow,
              },
            ]}
          />
        </LinearGradient>
      </View>

      {/* Calibration Warning with modern styling */}
      {isCalibrating && (
        <LinearGradient
          colors={['rgba(193, 164, 90, 0.9)', 'rgba(184, 148, 74, 0.8)']}
          style={styles.calibrationWarning}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.calibrationText}>Kalibre ediliyor...</Text>
          <Text
            style={[styles.calibrationText, { fontSize: 10, opacity: 0.9 }]}
          >
            Telefonunuzu 8 şeklinde hareket ettirin
          </Text>
        </LinearGradient>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  compassWrapper: {
    position: 'relative',
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 200,
  },
  glowRing1: {
    width: 250,
    height: 250,
    opacity: 0.3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  glowRing2: {
    width: 270,
    height: 270,
    opacity: 0.15,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  compass: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#C1A45A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  innerCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
  },
  svg: {
    position: 'absolute',
  },
  arrowContainer: {
    position: 'absolute',
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowGlow: {
    position: 'absolute',
    borderRadius: 40,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
  },
  arrowGlow1: {
    width: 70,
    height: 70,
    shadowRadius: 25,
  },
  arrowGlow2: {
    width: 90,
    height: 90,
    shadowRadius: 35,
  },
  arrow: {
    position: 'absolute',
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  calibrationWarning: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    gap: 4,
  },
  calibrationText: {
    color: '#FFFFFF',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default QiblaCompass;
