import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

/**
 * OrbitTabBar Component
 * Floating, glowing tab bar inspired by celestial orbits
 * Features gradient background, pulse animations, and crescent icon for Qibla
 */
const OrbitTabBar = ({ state, descriptors, navigation, isDark = false }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          isDark
            ? [
                'rgba(26,29,36,0.98)',
                'rgba(30,35,45,0.95)',
                'rgba(26,29,36,0.92)',
              ]
            : [
                'rgba(255,255,255,0.98)',
                'rgba(247,243,237,0.95)',
                'rgba(255,255,255,0.92)',
              ]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.gradientContainer}
      >
        <View style={styles.tabsContainer}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                ? options.title
                : route.name;

            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <TabButton
                key={route.key}
                route={route}
                label={label}
                isFocused={isFocused}
                onPress={onPress}
                isDark={isDark}
                isCenter={route.name === 'Qibla'} // Only Qibla has special animation
              />
            );
          })}
        </View>
      </LinearGradient>
    </View>
  );
};

/**
 * Individual Tab Button with scale effect for focused state
 */
const TabButton = ({ route, label, isFocused, onPress, isDark, isCenter }) => {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  // Get translated label based on route name
  const getTranslatedLabel = () => {
    switch (route.name) {
      case 'Home':
        return t('prayerTimes');
      case 'Qibla':
        return t('qiblaDirection');
      case 'Quote':
        return t('quoteOfDay');
      case 'Settings':
        return t('settings');
      default:
        return label;
    }
  };

  // Pulse animation for center (Qibla) button
  useEffect(() => {
    if (isCenter) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ).start();
    }
  }, [isCenter, pulseAnim]);

  // Scale animation for focused state
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isFocused ? 1 : 0,
      useNativeDriver: Platform.OS !== 'web',
      friction: 8,
      tension: 100,
    }).start();
  }, [isFocused, scaleAnim]);

  const getIconName = () => {
    if (route.name === 'Home') {
      return isFocused ? 'clock' : 'clock-outline';
    } else if (route.name === 'Qibla') {
      return 'mosque'; // Mosque icon for Qibla
    } else if (route.name === 'Quote') {
      return isFocused ? 'book-open-variant' : 'book-open-outline';
    } else if (route.name === 'Settings') {
      return isFocused ? 'cog' : 'cog-outline';
    }
    return 'circle';
  };

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  const focusedScale = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const iconColor = isFocused ? '#C1A45A' : isDark ? '#B8944A' : '#8B7355';

  // Calculate final scale
  const baseScale = isFocused ? focusedScale : new Animated.Value(1);
  const finalScale = isCenter
    ? Animated.multiply(baseScale, pulseScale)
    : baseScale;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tabButton, pressed && { opacity: 0.7 }]}
      android_ripple={{
        color: 'rgba(193, 164, 90, 0.2)',
        borderless: true,
        radius: 35,
      }}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: finalScale }],
          },
        ]}
      >
        {/* Icon */}
        <Icon
          name={getIconName()}
          size={
            isCenter && isFocused ? 30 : isFocused ? 26 : isCenter ? 28 : 24
          }
          color={iconColor}
        />

        {/* Label */}
        <Text
          variant="labelSmall"
          style={[
            styles.label,
            {
              color: iconColor,
              fontWeight: isFocused ? '700' : '600',
              opacity: isFocused ? 1 : 0.85,
            },
          ]}
        >
          {getTranslatedLabel()}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 70,
    borderRadius: 30,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 10,
        }),
  },
  gradientContainer: {
    flex: 1,
    borderRadius: 30,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    marginTop: 2,
    fontSize: 9,
    lineHeight: 12,
    height: 12,
    includeFontPadding: false,
    letterSpacing: 0.2,
  },
});

export default OrbitTabBar;
