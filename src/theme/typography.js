/**
 * Vakit - Typography System
 * Combining Arabic-inspired serif fonts with modern sans-serif
 */

export const fontFamilies = {
  // Headers - Arabic style serif (will be loaded as custom fonts)
  headerSerif: 'Amiri-Regular',
  headerSerifBold: 'Amiri-Bold',
  
  // Alternative Arabic serif
  headerAlt: 'Scheherazade-Regular',
  headerAltBold: 'Scheherazade-Bold',
  
  // Body - Clean modern sans-serif (system fallbacks)
  bodyRegular: 'Inter-Regular',
  bodyMedium: 'Inter-Medium',
  bodySemiBold: 'Inter-SemiBold',
  bodyBold: 'Inter-Bold',
  
  // System fallbacks
  systemRegular: 'System',
  systemMedium: 'System',
  systemBold: 'System',
};

/**
 * Font sizes following a harmonic scale
 */
export const fontSizes = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 34,
  '4xl': 42,
  '5xl': 52,
};

/**
 * Line heights
 */
export const lineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
};

/**
 * Letter spacing
 */
export const letterSpacing = {
  tighter: -0.5,
  tight: -0.25,
  normal: 0,
  wide: 0.5,
  wider: 1,
};

/**
 * Typography presets for common text styles
 */
export const textStyles = {
  // Headers
  h1: {
    fontFamily: fontFamilies.headerSerifBold,
    fontSize: fontSizes['4xl'],
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  h2: {
    fontFamily: fontFamilies.headerSerifBold,
    fontSize: fontSizes['3xl'],
    lineHeight: fontSizes['3xl'] * lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  h3: {
    fontFamily: fontFamilies.headerSerif,
    fontSize: fontSizes['2xl'],
    lineHeight: fontSizes['2xl'] * lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  h4: {
    fontFamily: fontFamilies.headerSerif,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.normal,
  },
  
  // Body text
  bodyLarge: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.relaxed,
  },
  body: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
  },
  bodySmall: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.normal,
  },
  
  // Special styles
  caption: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.normal,
    letterSpacing: letterSpacing.wide,
  },
  button: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: fontSizes.base,
    letterSpacing: letterSpacing.wider,
  },
  prayerName: {
    fontFamily: fontFamilies.headerSerif,
    fontSize: fontSizes.lg,
    letterSpacing: letterSpacing.wide,
  },
  prayerTime: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: fontSizes['2xl'],
    letterSpacing: letterSpacing.tight,
  },
};

/**
 * Font weights
 */
export const fontWeights = {
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};
