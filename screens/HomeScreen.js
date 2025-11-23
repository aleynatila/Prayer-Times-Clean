import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Hooks & Context
import ThemeContext from '../contexts/ThemeContext';
import { usePrayerTimes } from '../hooks/usePrayerTimes';

// Components
import BlurViewHeader, { getHeaderHeight } from '../components/BlurViewHeader';
import PrayerCard from '../components/PrayerCard';
import SolarSkyView from '../src/components/SolarSkyView';

/**
 * HomeScreen - Compact & Ambient Prayer Times Display
 *
 * Features:
 * - Minimalist header with location and time until next prayer
 * - Ambient gradient background that changes based on time of day
 * - Compact prayer time cards with visual hierarchy
 * - Smooth animations and transitions
 * - Pull-to-refresh functionality
 */
const HomeScreen = () => {
  const { t } = useTranslation();
  const { themeMode } = useContext(ThemeContext);
  const colorScheme = useColorScheme();
  const theme = useTheme();
  const colors = theme.colors;
  const isDark =
    themeMode === 'system' ? colorScheme === 'dark' : themeMode === 'dark';
  const insets = useSafeAreaInsets();

  const {
    prayerTimes,
    cityName,
    loading,
    error,
    nextPrayer,
    timeUntilNext,
    refresh,
  } = usePrayerTimes();

  const [refreshing, setRefreshing] = useState(false);

  // Memoize header height calculation
  const headerHeight = useMemo(() => getHeaderHeight(insets.top), [insets.top]);

  // Animated value for fade in
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [fadeAnim]);

  // Handle pull to refresh - memoized callback
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  // Render loading state
  if (loading && !prayerTimes) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <BlurViewHeader title={t('prayerTimes')} isDark={isDark} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {t('loading')}
          </Text>
        </View>
      </View>
    );
  }

  // Render error state
  if (error && !prayerTimes) {
    const isGPSDisabled =
      error.includes('GPS') || error.includes('Konum servisleri kapalı');

    const handleOpenSettings = () => {
      if (Platform.OS === 'android') {
        Linking.openSettings();
      }
    };

    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <BlurViewHeader title={t('prayerTimes')} isDark={isDark} />
        <View style={styles.centered}>
          <Icon
            name={isGPSDisabled ? 'crosshairs-gps' : 'alert-circle-outline'}
            size={64}
            color={colors.error}
          />
          <Text style={[styles.errorText, { color: colors.text }]}>
            {error}
          </Text>

          {isGPSDisabled && (
            <TouchableOpacity
              onPress={handleOpenSettings}
              style={styles.settingsButton}
            >
              <LinearGradient
                colors={[colors.primary, colors.secondary]}
                style={styles.retryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Icon name="map-marker-check" size={20} color="#FFFFFF" />
                <Text style={styles.retryText}>GPS Ayarlarını Aç</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={refresh} style={styles.retryButton}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.retryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="refresh" size={20} color="#FFFFFF" />
              <Text style={styles.retryText}>{t('retry')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Dynamic Solar Sky Background - Bottom Layer */}
      <View style={[StyleSheet.absoluteFill, styles.backgroundLayer]}>
        <SolarSkyView style={styles.solarSkyView} />
      </View>

      {/* Header */}
      <BlurViewHeader title={t('prayerTimes')} isDark={isDark} />

      {/* Content */}
      <ScrollView
        style={[styles.scrollView, { marginTop: headerHeight }]}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: 8,
            paddingBottom: 100 + insets.bottom,
          },
        ]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressViewOffset={0}
          />
        }
      >
        {/* Compact Info Card - Location & Next Prayer */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <View style={styles.infoCard}>
            {/* Remove BlurView completely for better visibility */}
            <LinearGradient
              colors={
                isDark
                  ? [
                      'rgba(26, 29, 36, 0.95)',
                      'rgba(30, 35, 45, 0.95)',
                      'rgba(26, 29, 36, 0.95)',
                    ]
                  : [
                      'rgba(255, 255, 255, 0.95)',
                      'rgba(255, 255, 255, 0.90)',
                      'rgba(255, 255, 255, 0.95)',
                    ]
              }
              style={styles.infoGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Location & Time of Day */}
              <View style={styles.locationContainer}>
                <Icon
                  name="map-marker"
                  size={18}
                  color={isDark ? '#D4B676' : '#C7A45D'}
                />
                <Text
                  style={[
                    styles.locationText,
                    { color: isDark ? '#FFFFFF' : '#2C2416' },
                  ]}
                >
                  {cityName || t('unknown')}
                </Text>
              </View>

              {/* Divider */}
              <View
                style={[
                  styles.divider,
                  {
                    backgroundColor: isDark
                      ? colors.divider
                      : 'rgba(0, 0, 0, 0.1)',
                  },
                ]}
              />

              {/* Next Prayer Info */}
              {nextPrayer && (
                <View style={styles.nextPrayerInfo}>
                  <View style={styles.nextPrayerHeader}>
                    <Icon
                      name="clock-outline"
                      size={20}
                      color={isDark ? '#D4B676' : '#C7A45D'}
                    />
                    <Text
                      style={[
                        styles.nextPrayerLabel,
                        { color: isDark ? '#FFFFFF' : '#6B5E4F' },
                      ]}
                    >
                      {t('nextPrayer')}
                    </Text>
                  </View>

                  <View style={styles.nextPrayerDetails}>
                    <Text
                      style={[
                        styles.nextPrayerName,
                        { color: isDark ? '#FFFFFF' : '#2C2416' },
                      ]}
                    >
                      {t(`prayers.${nextPrayer}`)}
                    </Text>
                    <View
                      style={[
                        styles.timeUntilBadge,
                        {
                          backgroundColor: isDark
                            ? 'rgba(212, 180, 118, 0.4)'
                            : 'rgba(199, 164, 93, 0.25)',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.timeUntilText,
                          { color: isDark ? '#FFFFFF' : '#2C2416' },
                        ]}
                      >
                        {timeUntilNext}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </LinearGradient>
          </View>
        </Animated.View>

        {/* Prayer Times List */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <View style={styles.prayerList}>
            {prayerTimes &&
              Object.entries(prayerTimes).map(([name, time], index) => (
                <View
                  key={name}
                  style={index === 0 ? null : styles.prayerCardSpacing}
                >
                  <PrayerCard
                    name={name}
                    time={time}
                    isNext={nextPrayer === name}
                    theme={theme}
                    isDark={isDark}
                  />
                </View>
              ))}
          </View>
        </Animated.View>

        {/* Bottom Spacing - Removed, using contentContainerStyle instead */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundLayer: {
    zIndex: 0,
  },
  solarSkyView: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  settingsButton: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 12,
  },
  retryButton: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  retryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    gap: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 100,
  },
  prayerCardSpacing: {
    marginTop: 2,
  },

  // Info Card Styles
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 20,
    overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  infoGradient: {
    padding: 20,
    borderRadius: 20,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  locationText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
    flex: 1,
  },
  divider: {
    height: 1,
    marginBottom: 16,
    opacity: 0.5,
  },
  nextPrayerInfo: {
    gap: 12,
  },
  nextPrayerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nextPrayerLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  nextPrayerDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nextPrayerName: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timeUntilBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timeUntilText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Prayer List Styles
  prayerList: {
    gap: 2,
    paddingHorizontal: 0,
    marginBottom: 20,
  },
});

export default HomeScreen;
