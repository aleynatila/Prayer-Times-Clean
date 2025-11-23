/**
 * Responsive utilities for scaling UI elements
 * Based on device screen dimensions
 */

import { Dimensions, Platform, StatusBar } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 12/13 Pro as reference)
const baseWidth = 390;
const baseHeight = 844;

/**
 * Scale size based on screen width
 */
export const scale = size => {
  const ratio = SCREEN_WIDTH / baseWidth;
  return Math.round(size * ratio);
};

/**
 * Scale size based on screen height
 */
export const verticalScale = size => {
  const ratio = SCREEN_HEIGHT / baseHeight;
  return Math.round(size * ratio);
};

/**
 * Scale with factor to limit extreme scaling
 * @param {number} size - The size to scale
 * @param {number} factor - Scaling factor (default 0.5)
 */
export const moderateScale = (size, factor = 0.5) => {
  return Math.round(size + (scale(size) - size) * factor);
};

/**
 * Get responsive font size with better scaling
 */
export const getFontSize = size => {
  // Use smaller factor for fonts to prevent too large text
  return moderateScale(size, 0.25);
};

/**
 * Screen dimensions and device categories
 */
export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmallDevice: SCREEN_WIDTH < 360,
  isMediumDevice: SCREEN_WIDTH >= 360 && SCREEN_WIDTH < 400,
  isLargeDevice: SCREEN_WIDTH >= 400,
  isTablet: SCREEN_WIDTH >= 768,
};

/**
 * Check if device is iPhone X or newer (has notch)
 */
export const hasNotch = () => {
  const dimen = Dimensions.get('window');
  return (
    Platform.OS === 'ios' &&
    !Platform.isPad &&
    !Platform.isTV &&
    (dimen.height >= 812 || dimen.width >= 812)
  );
};

/**
 * Get safe area paddings
 */
export const getSafeAreaPadding = () => {
  if (Platform.OS === 'ios') {
    return hasNotch() ? 44 : 20;
  }
  return StatusBar.currentHeight || 0;
};

/**
 * Responsive spacing based on device size - Better scaled
 */
export const responsiveSpacing = {
  xs: moderateScale(4, 0.3),
  sm: moderateScale(8, 0.3),
  md: moderateScale(16, 0.3),
  lg: moderateScale(24, 0.3),
  xl: moderateScale(32, 0.3),
  '2xl': moderateScale(48, 0.3),
  '3xl': moderateScale(64, 0.3),
};

/**
 * Responsive icon sizes - Better scaled
 */
export const responsiveIconSizes = {
  xs: moderateScale(16, 0.3),
  sm: moderateScale(20, 0.3),
  md: moderateScale(24, 0.3),
  lg: moderateScale(32, 0.3),
  xl: moderateScale(48, 0.3),
  '2xl': moderateScale(64, 0.3),
};

/**
 * Get responsive compass size - Better for different screens
 */
export const getCompassSize = () => {
  if (SCREEN.isSmallDevice) {
    return Math.min(SCREEN_WIDTH * 0.7, 240);
  }
  if (SCREEN.isTablet) {
    return Math.min(SCREEN_WIDTH * 0.5, 400);
  }
  return Math.min(SCREEN_WIDTH * 0.75, 320);
};

/**
 * Get card width for different layouts
 */
export const getCardWidth = (numColumns = 1, spacing = 16) => {
  const totalSpacing = spacing * (numColumns + 1);
  return (SCREEN_WIDTH - totalSpacing) / numColumns;
};

/**
 * Responsive font sizes for different text types
 */
export const responsiveFontSizes = {
  h1: getFontSize(32),
  h2: getFontSize(26),
  h3: getFontSize(22),
  h4: getFontSize(18),
  body: getFontSize(16),
  bodySmall: getFontSize(14),
  caption: getFontSize(12),
  tiny: getFontSize(10),
};

/**
 * Get responsive padding for containers
 */
export const getContainerPadding = () => {
  if (SCREEN.isSmallDevice) return moderateScale(12, 0.3);
  if (SCREEN.isTablet) return moderateScale(24, 0.3);
  return moderateScale(16, 0.3);
};
