import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * BlurViewHeader Component - Modern & Compact
 * Minimalist floating header with subtle animations
 */
const BlurViewHeader = ({ title, isDark = false }) => {
  const insets = useSafeAreaInsets();
  const [glowAnim] = useState(new Animated.Value(0));

  // Breathing animation for accent
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: Platform.OS !== 'web', // Only use native driver on mobile
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2500,
          useNativeDriver: Platform.OS !== 'web', // Only use native driver on mobile
        }),
      ]),
    ).start();
  }, [glowAnim]);

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.8],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          isDark
            ? [
                'rgba(15,20,25,0.98)',
                'rgba(26,29,36,0.95)',
                'rgba(15,20,25,0.92)',
              ]
            : [
                'rgba(247,243,237,0.98)',
                'rgba(255,255,255,0.95)',
                'rgba(247,243,237,0.92)',
              ]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.blurContainer}
      >
        <View
          style={[
            styles.content,
            { paddingTop: insets.top + 10, paddingBottom: 10 },
          ]}
        >
          <View style={styles.titleRow}>
            <Animated.View style={{ opacity: glowOpacity }}>
              <Text
                style={[
                  styles.accent,
                  { color: isDark ? '#D4B676' : '#B8944A' },
                ]}
              >
                ✦
              </Text>
            </Animated.View>

            <Text
              style={[
                styles.title,
                {
                  color: isDark ? '#FFFFFF' : '#3B2F2F',
                },
              ]}
            >
              {title}
            </Text>

            <Animated.View style={{ opacity: glowOpacity }}>
              <Text
                style={[
                  styles.accent,
                  { color: isDark ? '#D4B676' : '#B8944A' },
                ]}
              >
                ✦
              </Text>
            </Animated.View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 10,
  },
  blurContainer: {
    width: '100%',
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
    fontSize: 16,
  },
  accent: {
    fontSize: 12,
    fontWeight: '400',
  },
});

// Export header height calculator for responsive padding
export const getHeaderHeight = topInset => {
  // Title (16) + padding top (10) + padding bottom (10) + accent symbols (12 each) ≈ 40
  return topInset + 40;
};

export default React.memo(BlurViewHeader);
