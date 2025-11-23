export const COLORS = {
  light: {
    primary: '#7A8450', // Soft olive green
    secondary: '#C7A45D', // Warm gold
    background: '#F7F3ED', // Warm off-white
    surface: '#FFFFFF',
    surfaceVariant: '#FFF9F0', // Slightly warmer surface
    text: '#2C2416', // Warm dark brown
    textSecondary: '#6B5E4F', // Muted brown
    accent: '#4E8BA7', // Soft cerulean
    error: '#B85C5C',
    border: '#E5DCC8', // Soft beige border
    card: '#FFFFFF',
    cardElevated: '#FFFCF7', // Slightly elevated cards
    notification: '#7A8450',
    success: '#7A8450',
    divider: '#EFE8D8',
  },
  dark: {
    primary: '#D4B676', // Brighter gold for better visibility
    secondary: '#C7A45D', // Golden
    background: '#0F1419', // Deeper background
    surface: '#1A1D24', // Slate surface
    surfaceVariant: '#242830', // Lighter surface variant
    text: '#F4F0E6', // Warm off-white (main text)
    textSecondary: '#C9C3B5', // Lighter beige (secondary text)
    accent: '#5FA1BD', // Bright cerulean
    error: '#D67676',
    border: '#3A3F48', // Subtle border
    card: '#1A1D24',
    cardElevated: '#242830', // Elevated cards
    notification: '#D4B676',
    success: '#8F9862',
    divider: '#2A2F38',
  },
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  // If you want to add custom fonts:
  // regular: 'Poppins-Regular',
  // medium: 'Poppins-Medium',
  // bold: 'Poppins-Bold',
};

export const SIZES = {
  base: 8,
  font: 14,
  radius: 12,
  padding: 16,

  // Font sizes
  h1: 32,
  h2: 24,
  h3: 20,
  h4: 18,
  body: 16,
  small: 14,
  tiny: 12,
};

export const SHADOWS = {
  light: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4.65,
    elevation: 4,
  },
  dark: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5.84,
    elevation: 6,
  },
};

export const getTheme = isDark => ({
  colors: isDark ? COLORS.dark : COLORS.light,
  fonts: FONTS,
  sizes: SIZES,
  shadows: SHADOWS,
  dark: isDark,
});
