/**
 * Vakit - Main Theme Export
 * Centralized theme configuration
 */

import { colors, getThemeColors } from './colors';
import {
  getCardWidth,
  getCompassSize,
  getContainerPadding,
  getFontSize,
  moderateScale,
  responsiveFontSizes,
  responsiveIconSizes,
  responsiveSpacing,
  scale,
  SCREEN,
  verticalScale,
} from './responsive';
import { borderRadius, iconSizes, shadows, spacing } from './spacing';
import {
  fontFamilies,
  fontSizes,
  fontWeights,
  letterSpacing,
  lineHeights,
  textStyles,
} from './typography';

/**
 * Get complete theme object based on mode
 */
export const getTheme = (isDark = false) => {
  const themeColors = getThemeColors(isDark);

  return {
    isDark,
    colors: {
      ...colors,
      ...themeColors,
    },
    typography: {
      fontFamilies,
      fontSizes: responsiveFontSizes,
      lineHeights,
      letterSpacing,
      textStyles,
      fontWeights,
    },
    spacing,
    borderRadius,
    shadows,
    iconSizes,
    responsive: {
      scale,
      verticalScale,
      moderateScale,
      getFontSize,
      SCREEN,
      spacing: responsiveSpacing,
      iconSizes: responsiveIconSizes,
      fontSizes: responsiveFontSizes,
      getCompassSize,
      getCardWidth,
      getContainerPadding,
    },
  };
};

/**
 * Default export
 */
export default {
  colors,
  getThemeColors,
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacing,
  textStyles,
  fontWeights,
  spacing,
  borderRadius,
  shadows,
  iconSizes,
  getTheme,
  scale,
  verticalScale,
  moderateScale,
  getFontSize,
  SCREEN,
};
