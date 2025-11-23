import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from 'react-native-paper';
import IoniconsIcon from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

/**
 * PrayerCard Component
 * Illuminated, asymmetrical cards inspired by Islamic manuscript edges
 * Features gradient rim, glow effects, and geometric texture overlay
 */
const PrayerCard = ({ name, time, isNext, theme, isDark = true }) => {
  const { t } = useTranslation();
  const glowAnim = useRef(new Animated.Value(0)).current;

  // Gentle pulsing glow for active prayer
  useEffect(() => {
    if (isNext) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ).start();
    } else {
      glowAnim.setValue(0);
    }
  }, [isNext, glowAnim]);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.5],
  });

  return (
    <View style={styles.cardContainer}>
      {/* Multi-Layer Outer Glow for Active Prayer */}
      {isNext && (
        <>
          <Animated.View
            style={[
              styles.outerGlow,
              styles.glowLayer3,
              {
                opacity: glowOpacity.interpolate({
                  inputRange: [0.2, 0.5],
                  outputRange: [0.1, 0.25],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.outerGlow,
              styles.glowLayer2,
              {
                opacity: glowOpacity.interpolate({
                  inputRange: [0.2, 0.5],
                  outputRange: [0.15, 0.35],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.outerGlow,
              styles.glowLayer1,
              {
                opacity: glowOpacity,
              },
            ]}
          />
        </>
      )}

      {/* Main Card - No Blur, just solid gradient */}
      <View style={styles.cardWrapper}>
        <LinearGradient
          colors={
            isNext
              ? isDark
                ? [
                    'rgba(212, 180, 118, 0.95)',
                    'rgba(193, 164, 90, 0.9)',
                    'rgba(193, 164, 90, 0.85)',
                  ]
                : [
                    'rgba(255, 255, 255, 0.95)',
                    'rgba(255, 255, 255, 0.90)',
                    'rgba(255, 255, 255, 0.85)',
                  ]
              : isDark
              ? [
                  'rgba(26, 29, 36, 0.95)',
                  'rgba(30, 35, 45, 0.95)',
                  'rgba(26, 29, 36, 0.95)',
                ]
              : [
                  'rgba(255, 255, 255, 0.90)',
                  'rgba(255, 255, 255, 0.85)',
                  'rgba(255, 255, 255, 0.90)',
                ]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* Shimmering Inner Rim */}
          <View style={styles.innerRimContainer}>
            <Animated.View
              style={[styles.innerRim, { opacity: isNext ? glowOpacity : 0.3 }]}
            >
              <LinearGradient
                colors={
                  isDark
                    ? [
                        'rgba(193, 164, 90, 0.6)',
                        'transparent',
                        'rgba(193, 164, 90, 0.4)',
                        'transparent',
                      ]
                    : [
                        'rgba(193, 164, 90, 0.7)',
                        'transparent',
                        'rgba(212, 182, 118, 0.6)',
                        'transparent',
                      ]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.rimGradient}
              />
            </Animated.View>
          </View>

          {/* Islamic Geometric Pattern Overlay */}
          <View style={[styles.patternOverlay, { opacity: 0.06 }]}>
            <View style={styles.pattern} />
          </View>

          {/* Card Content */}
          <View style={styles.content}>
            <View style={styles.nameContainer}>
              {/* Prayer Icon */}
              <View
                style={[
                  styles.prayerIcon,
                  {
                    backgroundColor: isNext
                      ? isDark
                        ? 'rgba(212, 180, 118, 0.95)'
                        : 'rgba(193, 164, 90, 0.9)'
                      : isDark
                      ? 'rgba(212, 180, 118, 0.6)'
                      : 'rgba(199, 164, 93, 0.65)',
                    borderWidth: isNext ? 2 : 1,
                    borderColor: isNext
                      ? isDark
                        ? '#FFD700'
                        : '#D4B676'
                      : isDark
                      ? 'rgba(212, 180, 118, 0.8)'
                      : 'rgba(193, 164, 90, 0.7)',
                  },
                ]}
              >
                {(() => {
                  const icon = getPrayerIcon(name);
                  const IconComponent =
                    icon.library === 'IoniconsIcon' ? IoniconsIcon : Icon;
                  return (
                    <IconComponent
                      name={icon.name}
                      size={26}
                      color={isDark ? '#2C2416' : '#FFFFFF'}
                    />
                  );
                })()}
              </View>

              <View style={styles.nameTextContainer}>
                <Text
                  variant="titleMedium"
                  style={[
                    styles.name,
                    {
                      color: isDark ? '#FFFFFF' : '#2C2416',
                      fontWeight: isNext ? '700' : '600',
                      ...(Platform.OS === 'web'
                        ? {
                            textShadow: isNext
                              ? isDark
                                ? '0 1px 3px rgba(193, 164, 90, 0.5)'
                                : '0 1px 3px rgba(122, 132, 80, 0.3)'
                              : 'none',
                          }
                        : {
                            textShadowColor: isNext
                              ? isDark
                                ? 'rgba(193, 164, 90, 0.5)'
                                : 'rgba(122, 132, 80, 0.3)'
                              : 'transparent',
                            textShadowOffset: { width: 0, height: 1 },
                            textShadowRadius: 3,
                          }),
                    },
                  ]}
                >
                  {t(`prayers.${name}`)}
                </Text>
                {isNext && (
                  <View style={styles.badge}>
                    <LinearGradient
                      colors={
                        isDark ? ['#C1A45A', '#B8944A'] : ['#C7A45D', '#D4B676']
                      }
                      style={styles.badgeGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Icon name="star-four-points" size={12} color="#FFFFFF" />
                      <Text style={styles.badgeText}>{t('next')}</Text>
                    </LinearGradient>
                  </View>
                )}
              </View>
            </View>

            <Text
              variant="headlineSmall"
              style={[
                styles.time,
                {
                  color: isDark ? '#FFFFFF' : '#2C2416',
                  fontWeight: 'bold',
                  ...(Platform.OS === 'web'
                    ? {
                        textShadow: isNext
                          ? '0 1px 4px rgba(193, 164, 90, 0.4)'
                          : '0 1px 4px rgba(0,0,0,0.2)',
                      }
                    : {
                        textShadowColor: isNext
                          ? 'rgba(193, 164, 90, 0.4)'
                          : 'rgba(0,0,0,0.2)',
                        textShadowOffset: { width: 0, height: 1 },
                        textShadowRadius: 4,
                      }),
                },
              ]}
            >
              {time}
            </Text>
          </View>
        </LinearGradient>
      </View>
    </View>
  );
};

// Helper function for prayer icons
const getPrayerIcon = prayerName => {
  const iconMap = {
    Fajr: {
      library: 'Icon',
      name: 'weather-sunset-up',
      color: '#FDB813',
    },
    Sunrise: { library: 'IoniconsIcon', name: 'sunny', color: '#FFD700' },
    Dhuhr: {
      library: 'Icon',
      name: 'white-balance-sunny',
      color: '#FFA500',
    },
    Asr: {
      library: 'Icon',
      name: 'weather-sunset-down',
      color: '#FF8C00',
    },
    Maghrib: {
      library: 'Icon',
      name: 'weather-sunset',
      color: '#FF6347',
    },
    Isha: {
      library: 'Icon',
      name: 'moon-waning-crescent',
      color: '#87CEEB',
    },
  };
  return (
    iconMap[prayerName] || {
      library: 'Icon',
      name: 'mosque',
      color: '#C1A45A',
    }
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 16,
    marginVertical: 10,
    position: 'relative',
  },
  outerGlow: {
    position: 'absolute',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  glowLayer3: {
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    backgroundColor: '#C1A45A',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 30px #C1A45A',
        }
      : {
          shadowColor: '#C1A45A',
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 30,
          elevation: 15,
        }),
  },
  glowLayer2: {
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    backgroundColor: '#C1A45A',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 20px #C1A45A',
        }
      : {
          shadowColor: '#C1A45A',
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 20,
          elevation: 10,
        }),
  },
  glowLayer1: {
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: '#C1A45A',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 0 12px #C1A45A',
        }
      : {
          shadowColor: '#C1A45A',
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 12,
          elevation: 8,
        }),
  },
  cardWrapper: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
  },
  blurContainer: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    overflow: 'hidden',
  },
  card: {
    padding: 20,
    minHeight: 85,
    justifyContent: 'center',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  innerRimContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  innerRim: {
    flex: 1,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  rimGradient: {
    flex: 1,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  patternOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pattern: {
    flex: 1,
    backgroundColor: '#C1A45A',
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  prayerIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          elevation: 0,
        }),
  },
  nameTextContainer: {
    flex: 1,
    gap: 4,
  },
  name: {
    letterSpacing: 0.5,
  },
  time: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 1.5,
    fontSize: 26,
  },
  badge: {
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  badgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});

export default PrayerCard;
