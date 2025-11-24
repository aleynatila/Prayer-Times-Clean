import { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Platform,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Button, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import QiblaCompass from '../components/QiblaCompass';
import ThemeContext from '../contexts/ThemeContext';
import { useQiblaDirection } from '../hooks/useQiblaDirection';

// Icon component for refresh button
const RefreshIcon = () => <Icon name="refresh" size={20} color="#FFF" />;

/**
 * QiblaScreen Component
 * Modern immersive experience for finding Qibla direction
 * Features real-time compass, visual feedback, and step-by-step guidance
 */
const QiblaScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { themeMode } = useContext(ThemeContext);
  const colorScheme = useColorScheme();
  const theme = useTheme();
  const isDark =
    themeMode === 'system' ? colorScheme === 'dark' : themeMode === 'dark';

  const {
    qiblaAngle,
    heading,
    qiblaDirection,
    distance,
    location,
    isCalibrating,
    error,
    refresh,
  } = useQiblaDirection();

  const [pulseAnim] = useState(new Animated.Value(1));
  const [isAligned, setIsAligned] = useState(false);
  const pulseAnimationRef = useRef(null);
  const previousAlignedState = useRef(false);

  // Hide tab bar for immersive experience
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: 'none' },
    });

    return () => {
      navigation.setOptions({
        tabBarStyle: undefined,
      });
    };
  }, [navigation]);

  // Check if aligned with Qibla (within 5 degrees)
  useEffect(() => {
    const aligned = Math.abs(qiblaAngle) < 5 || Math.abs(qiblaAngle - 360) < 5;

    // Only update state if alignment status changed
    if (aligned !== previousAlignedState.current) {
      previousAlignedState.current = aligned;
      setIsAligned(aligned);

      // Stop any existing animation
      if (pulseAnimationRef.current) {
        pulseAnimationRef.current.stop();
        pulseAnimationRef.current = null;
      }

      if (aligned) {
        // Pulse animation when aligned
        pulseAnimationRef.current = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.1,
              duration: 800,
              useNativeDriver: Platform.OS !== 'web',
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: Platform.OS !== 'web',
            }),
          ]),
        );
        pulseAnimationRef.current.start();
      } else {
        pulseAnim.setValue(1);
      }
    }
  }, [qiblaAngle, pulseAnim]);

  if (error) {
    const isSensorError =
      error.includes('Manyetometre') || error.includes('sensörü');

    return (
      <View style={styles.container}>
        <LinearGradient
          colors={isDark ? ['#1A1D24', '#242830'] : ['#F7F3ED', '#FFF9F0']}
          style={styles.backgroundGradient}
        />
        <SafeAreaView style={styles.errorContainer} edges={['top']}>
          <View style={styles.errorContent}>
            <Icon
              name={
                isSensorError ? 'compass-off-outline' : 'alert-circle-outline'
              }
              size={80}
              color={theme.colors.primary}
            />
            <Text style={[styles.errorTitle, { color: theme.colors.text }]}>
              {error}
            </Text>
            {!isSensorError && (
              <Text
                style={[
                  styles.errorDesc,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Lütfen konum izinlerini kontrol edin ve tekrar deneyin
              </Text>
            )}
            {isSensorError && location && distance && (
              <View style={styles.sensorErrorInfo}>
                <Text
                  style={[
                    styles.errorDesc,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Konumunuz alındı, ancak pusula sensörü olmadan dinamik yön
                  gösterilemez.
                </Text>
                <View style={styles.staticQiblaInfo}>
                  <Icon name="kaaba" size={40} color={theme.colors.primary} />
                  <Text
                    style={[
                      styles.staticQiblaText,
                      { color: theme.colors.text },
                    ]}
                  >
                    Kıble Yönü: {Math.round(qiblaDirection)}°
                  </Text>
                  <Text
                    style={[
                      styles.staticDistanceText,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    Mesafe: {distance.toLocaleString('tr-TR')} km
                  </Text>
                </View>
              </View>
            )}
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.secondary]}
              style={styles.retryButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Button
                mode="text"
                icon={RefreshIcon}
                onPress={refresh}
                labelStyle={{ color: '#FFF', fontWeight: '700', fontSize: 15 }}
              >
                {t('retry')}
              </Button>
            </LinearGradient>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Get direction guidance text
  const getDirectionGuidance = () => {
    const angle = qiblaAngle;
    if (angle < 5 || angle > 355)
      return {
        text: 'Mükemmel! Kıbleye yöneldiniz ✓',
        color: isDark ? '#81C784' : '#4CAF50',
        icon: 'check-circle',
      };
    if (angle >= 5 && angle < 45)
      return {
        text: 'Sağa dönün →',
        color: isDark ? '#FFD54F' : theme.colors.secondary,
        icon: 'arrow-right',
      };
    if (angle >= 45 && angle < 135)
      return {
        text: 'Sağa dönmeye devam →→',
        color: isDark ? '#FFD54F' : theme.colors.secondary,
        icon: 'rotate-right',
      };
    if (angle >= 135 && angle < 225)
      return {
        text: '180° dönün ↻',
        color: isDark ? '#FFB74D' : theme.colors.accent,
        icon: 'rotate-3d-variant',
      };
    if (angle >= 225 && angle < 315)
      return {
        text: 'Sola dönmeye devam ←←',
        color: isDark ? '#FFD54F' : theme.colors.secondary,
        icon: 'rotate-left',
      };
    return {
      text: 'Sola dönün ←',
      color: isDark ? '#FFD54F' : theme.colors.secondary,
      icon: 'arrow-left',
    };
  };

  const guidance = getDirectionGuidance();

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Atmospheric Background with gradient based on alignment */}
      <LinearGradient
        colors={
          isDark
            ? isAligned
              ? ['#1A3A1A', '#1E2638', '#27304A']
              : ['#1A1D24', '#1E2638', '#27304A']
            : ['#FFF9F0', '#F7EFE5', '#F0E6D8']
        }
        style={styles.backgroundGradient}
      />

      {/* Green Glow Overlay from Top - Only when aligned */}
      {isAligned && (
        <Animated.View style={[styles.glowOverlay, { opacity: pulseAnim }]}>
          <LinearGradient
            colors={
              isDark
                ? [
                    'rgba(76, 175, 80, 0.4)',
                    'rgba(76, 175, 80, 0.25)',
                    'rgba(76, 175, 80, 0.1)',
                    'transparent',
                  ]
                : [
                    'rgba(76, 175, 80, 0.5)',
                    'rgba(102, 187, 106, 0.35)',
                    'rgba(76, 175, 80, 0.15)',
                    'transparent',
                  ]
            }
            style={styles.glowGradient}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.6 }}
          />
        </Animated.View>
      )}

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          {/* Elegant Header */}
          <View style={styles.header}>
            <View style={styles.headerCard}>
              <View style={styles.titleRow}>
                <Icon name="mosque" size={24} color={theme.colors.primary} />
                <Text
                  style={[
                    styles.title,
                    { color: isDark ? '#FFFFFF' : theme.colors.text },
                  ]}
                >
                  {t('qiblaDirection')}
                </Text>
              </View>
              {distance && (
                <View style={styles.distanceChip}>
                  <Icon
                    name="map-marker-distance"
                    size={14}
                    color={theme.colors.secondary}
                  />
                  <Text
                    style={[
                      styles.distanceText,
                      { color: isDark ? '#FFFFFF' : theme.colors.text },
                    ]}
                  >
                    {distance.toLocaleString('tr-TR')} km
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Direction Guidance - Prominent */}
          <Animated.View
            style={[
              styles.guidanceContainer,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <LinearGradient
              colors={
                isAligned
                  ? isDark
                    ? [
                        'rgba(76, 175, 80, 0.35)',
                        'rgba(76, 175, 80, 0.25)',
                        'rgba(76, 175, 80, 0.35)',
                      ]
                    : [
                        'rgba(76, 175, 80, 0.45)',
                        'rgba(102, 187, 106, 0.35)',
                        'rgba(76, 175, 80, 0.3)',
                      ]
                  : isDark
                  ? [
                      'rgba(212, 180, 118, 0.35)',
                      'rgba(193, 164, 90, 0.25)',
                      'rgba(212, 180, 118, 0.35)',
                    ]
                  : [
                      'rgba(122, 132, 80, 0.25)',
                      'rgba(122, 132, 80, 0.18)',
                      'rgba(122, 132, 80, 0.25)',
                    ]
              }
              style={styles.guidanceCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name={guidance.icon} size={28} color={guidance.color} />
              <Text style={[styles.guidanceText, { color: guidance.color }]}>
                {guidance.text}
              </Text>
              <View
                style={[
                  styles.angleBadge,
                  {
                    backgroundColor: isAligned
                      ? isDark
                        ? 'rgba(76, 175, 80, 0.3)'
                        : 'rgba(76, 175, 80, 0.25)'
                      : isDark
                      ? 'rgba(212, 180, 118, 0.3)'
                      : 'rgba(193, 164, 90, 0.25)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.angleText,
                    { color: isDark ? '#FFFFFF' : theme.colors.text },
                  ]}
                >
                  {Math.round(qiblaAngle)}°
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Main Compass */}
          <View style={styles.compassContainer}>
            <QiblaCompass
              qiblaAngle={qiblaAngle}
              heading={heading}
              isCalibrating={isCalibrating}
              isAligned={isAligned}
              theme={theme}
              isDark={isDark}
            />
          </View>

          {/* Info Cards Row */}
          <View style={styles.infoRow}>
            <View
              style={[
                styles.infoCardSmall,
                {
                  backgroundColor: isDark
                    ? 'rgba(26, 29, 36, 0.6)'
                    : theme.colors.cardElevated,
                },
              ]}
            >
              <Icon name="compass" size={18} color={theme.colors.primary} />
              <Text
                style={[
                  styles.infoLabel,
                  { color: isDark ? '#E5E0D5' : theme.colors.textSecondary },
                ]}
              >
                Yönünüz
              </Text>
              <Text
                style={[
                  styles.infoValueSmall,
                  { color: isDark ? '#FFFFFF' : theme.colors.text },
                ]}
              >
                {Math.round(heading)}°
              </Text>
            </View>

            <View
              style={[
                styles.infoCardSmall,
                {
                  backgroundColor: isDark
                    ? 'rgba(26, 29, 36, 0.6)'
                    : theme.colors.cardElevated,
                },
              ]}
            >
              <Icon name="mosque" size={18} color={theme.colors.secondary} />
              <Text
                style={[
                  styles.infoLabel,
                  { color: isDark ? '#E5E0D5' : theme.colors.textSecondary },
                ]}
              >
                Kıble
              </Text>
              <Text
                style={[
                  styles.infoValueSmall,
                  { color: isDark ? '#FFFFFF' : theme.colors.text },
                ]}
              >
                {Math.round(qiblaDirection)}°
              </Text>
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.instructionsContainer}>
            <View
              style={[
                styles.instructionChip,
                {
                  backgroundColor: isDark
                    ? 'rgba(212, 180, 118, 0.25)'
                    : 'rgba(193, 164, 90, 0.15)',
                },
              ]}
            >
              <Icon name="cellphone" size={16} color={theme.colors.primary} />
              <Text
                style={[
                  styles.instructionText,
                  { color: isDark ? '#FFFFFF' : theme.colors.textSecondary },
                ]}
              >
                Telefonu düz tutun ve döndürün
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glowOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },
  glowGradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    zIndex: 2,
  },
  content: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorContent: {
    alignItems: 'center',
    gap: 16,
    maxWidth: 320,
    paddingBottom: 80,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  errorDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  sensorErrorInfo: {
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  staticQiblaInfo: {
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 16,
    backgroundColor: 'rgba(193, 164, 90, 0.1)',
    borderRadius: 16,
    minWidth: 200,
  },
  staticQiblaText: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  staticDistanceText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  retryButtonGradient: {
    borderRadius: 16,
    marginTop: 16,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 3,
          elevation: 0,
        }),
  },
  header: {
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerCard: {
    alignItems: 'center',
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  distanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(193, 164, 90, 0.15)',
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  guidanceContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  guidanceCard: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    gap: 8,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 0,
        }),
  },
  guidanceText: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  angleBadge: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(193, 164, 90, 0.2)',
  },
  angleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  compassContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    paddingVertical: 12,
  },
  infoCardSmall: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    alignItems: 'center',
    gap: 4,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 2,
          elevation: 0,
        }),
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValueSmall: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  instructionsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 80,
    alignItems: 'center',
  },
  instructionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  instructionText: {
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
  },
});

export default QiblaScreen;
