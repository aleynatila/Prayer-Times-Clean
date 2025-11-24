import notifee from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { STORAGE_KEYS } from '../constants/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * OnboardingScreen - Beautiful, Modern Onboarding Experience
 */
const OnboardingScreen = ({ onComplete }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const slides = [
    {
      id: '1',
      title: t('onboarding.page1.title') || 'Accurate Prayer Times',
      subtitle:
        t('onboarding.page1.description') ||
        'Get precise prayer times for your location with multiple calculation methods',
      icon: 'clock-time-four-outline',
      gradient: ['#667eea', '#764ba2'],
      accentColor: '#667eea',
    },
    {
      id: '2',
      title: t('onboarding.page2.title') || 'Qibla Compass',
      subtitle:
        t('onboarding.page2.description') ||
        'Find the exact direction to Kaaba from anywhere in the world',
      icon: 'compass-outline',
      gradient: ['#f093fb', '#f5576c'],
      accentColor: '#f5576c',
    },
    {
      id: '3',
      title: t('onboarding.page3.title') || 'Daily Inspiration',
      subtitle:
        t('onboarding.page3.description') ||
        'Discover beautiful Islamic quotes and wisdom every day',
      icon: 'book-open-page-variant-outline',
      gradient: ['#4facfe', '#00f2fe'],
      accentColor: '#00f2fe',
    },
    {
      id: '4',
      title: t('onboarding.page4.title') || 'Smart Notifications',
      subtitle:
        t('onboarding.page4.description') ||
        'Never miss a prayer with customizable notifications and reminders',
      icon: 'bell-outline',
      gradient: ['#43e97b', '#38f9d7'],
      accentColor: '#43e97b',
    },
  ];

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const handleMomentumScrollEnd = event => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  const scrollTo = index => {
    scrollViewRef.current?.scrollTo({
      x: index * SCREEN_WIDTH,
      animated: true,
    });
    setCurrentIndex(index);
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollTo(currentIndex + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    if (currentIndex === slides.length - 1) {
      try {
        await notifee.requestPermission();
      } catch (error) {
        console.log('Permission error:', error);
      }
    }

    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
    onComplete();
  };

  const renderSlide = (item, index) => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.8, 1, 0.8],
      extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.3, 1, 0.3],
      extrapolate: 'clamp',
    });

    const translateY = scrollX.interpolate({
      inputRange,
      outputRange: [30, 0, 30],
      extrapolate: 'clamp',
    });

    return (
      <View key={item.id} style={styles.slide}>
        <Animated.View
          style={[
            styles.slideContent,
            {
              opacity,
              transform: [{ scale }, { translateY }],
            },
          ]}
        >
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={item.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconGradient}
            >
              <View style={styles.iconInner}>
                <Icon name={item.icon} size={70} color="#FFFFFF" />
              </View>
            </LinearGradient>

            <View
              style={[
                styles.decorativeRing,
                styles.ring1,
                { borderColor: item.accentColor },
              ]}
            />
            <View
              style={[
                styles.decorativeRing,
                styles.ring2,
                { borderColor: item.accentColor },
              ]}
            />
            <View
              style={[
                styles.decorativeRing,
                styles.ring3,
                { borderColor: item.accentColor },
              ]}
            />
          </View>

          <View style={styles.textContent}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>

          <View style={styles.featuresContainer}>
            <View
              style={[styles.featureDot, { backgroundColor: item.accentColor }]}
            />
            <View
              style={[styles.featureDot, { backgroundColor: item.accentColor }]}
            />
            <View
              style={[styles.featureDot, { backgroundColor: item.accentColor }]}
            />
          </View>
        </Animated.View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 12),
            opacity: fadeAnim,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Prayer Times</Text>
          {currentIndex < slides.length - 1 && (
            <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
              <Text style={styles.skipText}>
                {t('onboarding.skip') || 'Skip'}
              </Text>
              <Icon name="chevron-right" size={18} color="#667eea" />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      <Animated.View style={[styles.slidesContainer, { opacity: fadeAnim }]}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          scrollEventThrottle={16}
          decelerationRate="fast"
          bounces={false}
        >
          {slides.map((item, index) => renderSlide(item, index))}
        </ScrollView>
      </Animated.View>

      <Animated.View
        style={[
          styles.footer,
          {
            paddingBottom: Math.max(insets.bottom, 16),
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.pagination}>
          {slides.map((slide, index) => {
            const inputRange = [
              (index - 1) * SCREEN_WIDTH,
              index * SCREEN_WIDTH,
              (index + 1) * SCREEN_WIDTH,
            ];

            const dotScale = scrollX.interpolate({
              inputRange,
              outputRange: [0.8, 1.4, 0.8],
              extrapolate: 'clamp',
            });

            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });

            return (
              <TouchableOpacity
                key={index}
                onPress={() => scrollTo(index)}
                style={styles.dotContainer}
              >
                <Animated.View
                  style={[
                    styles.dot,
                    {
                      transform: [{ scale: dotScale }],
                      opacity: dotOpacity,
                      backgroundColor: slides[currentIndex].accentColor,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.8}
          style={styles.buttonContainer}
        >
          <LinearGradient
            colors={slides[currentIndex].gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              {currentIndex === slides.length - 1
                ? t('onboarding.getStarted') || 'Get Started'
                : t('onboarding.next') || 'Next'}
            </Text>
            <Icon
              name={
                currentIndex === slides.length - 1 ? 'check' : 'arrow-right'
              }
              size={24}
              color="#FFFFFF"
            />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#F0F4FF',
    borderRadius: 18,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
    marginRight: 2,
  },
  slidesContainer: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
  },
  slideContent: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconContainer: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconGradient: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  iconInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorativeRing: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 1000,
  },
  ring1: {
    width: 180,
    height: 180,
    opacity: 0.15,
  },
  ring2: {
    width: 220,
    height: 220,
    opacity: 0.1,
  },
  ring3: {
    width: 260,
    height: 260,
    opacity: 0.05,
  },
  textContent: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 34,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 4,
  },
  featuresContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  featureDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    gap: 6,
  },
  dotContainer: {
    padding: 4,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  buttonContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 28,
    gap: 10,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
});

export default OnboardingScreen;
