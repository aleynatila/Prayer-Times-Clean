import { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

/**
 * SkeletonLoader Component
 * Animated placeholder for loading states
 */
const SkeletonLoader = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ).start();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

/**
 * SkeletonCard Component
 * Pre-built skeleton for card layouts
 */
export const SkeletonCard = ({ isDark = false }) => {
  const bgColor = isDark ? '#2A2D35' : '#E8E8E8';

  return (
    <View
      style={[styles.card, { backgroundColor: isDark ? '#1E2129' : '#F5F5F5' }]}
    >
      <View style={styles.cardContent}>
        {/* Icon Circle */}
        <SkeletonLoader
          width={44}
          height={44}
          borderRadius={22}
          style={{ backgroundColor: bgColor }}
        />

        {/* Text Content */}
        <View style={styles.cardText}>
          <SkeletonLoader
            width="60%"
            height={16}
            borderRadius={4}
            style={{ backgroundColor: bgColor, marginBottom: 8 }}
          />
          <SkeletonLoader
            width="40%"
            height={13}
            borderRadius={4}
            style={{ backgroundColor: bgColor }}
          />
        </View>
      </View>
    </View>
  );
};

/**
 * SkeletonSettings Component
 * Complete skeleton for settings screen
 */
export const SkeletonSettings = ({ isDark = false }) => {
  return (
    <View style={styles.container}>
      {/* Section 1 */}
      <View style={styles.section}>
        <SkeletonLoader
          width="30%"
          height={36}
          borderRadius={12}
          style={{
            backgroundColor: isDark ? '#2A2D35' : '#E8E8E8',
            marginBottom: 12,
          }}
        />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
      </View>

      {/* Section 2 */}
      <View style={styles.section}>
        <SkeletonLoader
          width="25%"
          height={36}
          borderRadius={12}
          style={{
            backgroundColor: isDark ? '#2A2D35' : '#E8E8E8',
            marginBottom: 12,
          }}
        />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
      </View>

      {/* Section 3 */}
      <View style={styles.section}>
        <SkeletonLoader
          width="20%"
          height={36}
          borderRadius={12}
          style={{
            backgroundColor: isDark ? '#2A2D35' : '#E8E8E8',
            marginBottom: 12,
          }}
        />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
        <View style={{ height: 10 }} />
        <SkeletonCard isDark={isDark} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E0E0E0',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 2,
        }),
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    ...(Platform.OS === 'web' ? {} : { gap: 14 }),
  },
  cardText: {
    flex: 1,
    ...(Platform.OS === 'web' ? { marginLeft: 14 } : {}),
  },
});

export default SkeletonLoader;
