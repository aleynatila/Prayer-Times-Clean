/**
 * Vakit - Islamic Prayer Times App
 * Color Palette inspired by traditional Islamic art and warm earthy tones
 */

export const colors = {
  // Day Theme - Warm manuscript tones
  backgroundDay: "#F7EED3",
  backgroundDayLight: "#FFF9E8",
  backgroundDayCard: "#FFF5DC",

  // Night Theme - Deep serene blues
  backgroundNight: "#1E2331",
  backgroundNightLight: "#2A3244",
  backgroundNightCard: "#252B3D",

  // Text colors
  textPrimary: "#3B2F2F",
  textSecondary: "#5D4E4E",
  textLight: "#F4F0E6",
  textLightSecondary: "#C9C3B5",

  // Accent colors - Golden, Olive, Cerulean
  accentGold: "#C7A45D",
  accentGoldLight: "#D4B676",
  accentGoldDark: "#B8944A",

  olive: "#7A8450",
  oliveLight: "#8F9862",
  oliveDark: "#6A7343",

  cerulean: "#4E8BA7",
  ceruleanLight: "#5FA1BD",
  ceruleanDark: "#3F7188",

  // Utility colors
  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",

  // Semantic colors
  success: "#7A8450",
  warning: "#C7A45D",
  error: "#B85C5C",
  info: "#4E8BA7",

  // Shadow & overlays
  shadowLight: "rgba(59, 47, 47, 0.1)",
  shadowMedium: "rgba(59, 47, 47, 0.2)",
  shadowDark: "rgba(0, 0, 0, 0.3)",
  overlay: "rgba(30, 35, 49, 0.5)",
};

/**
 * Sky Gradients for Prayer Times - "The Rhythm of Light"
 * Based on real solar positions and atmospheric colors
 * Enhanced with starry backgrounds and ambient lighting
 */
export const skyGradients = {
  imsak: {
    colors: ["#0F1419", "#1C2233", "#2A3347", "#3F4A5F"],
    name: "İmsak",
    atmosphere: "Dawn Mist",
    stars: true,
    starDensity: "high", // 20 stars
    starOpacity: 0.7,
    ambientLight: "purple-blue",
  },
  gunes: {
    colors: ["#FF9A56", "#FFB347", "#F9D57C", "#FFF4E0"],
    name: "Güneş",
    atmosphere: "Sunrise Glow",
    stars: false,
    sunGlow: true,
    ambientLight: "warm-orange",
  },
  ogle: {
    colors: ["#87CEEB", "#B4D7ED", "#E0F2F7", "#FFF9F0"],
    name: "Öğle",
    atmosphere: "Midday Warmth",
    stars: false,
    sunGlow: true,
    ambientLight: "bright-sky",
  },
  ikindi: {
    colors: ["#E07A3F", "#E4A76F", "#F2C791", "#FFE5B4"],
    name: "İkindi",
    atmosphere: "Golden Hour",
    stars: false,
    sunGlow: true,
    ambientLight: "golden",
  },
  aksam: {
    colors: ["#2A1A40", "#4A2C4D", "#6B3E5A", "#8B5A6B"],
    name: "Akşam",
    atmosphere: "Dusk Fall",
    stars: true,
    starDensity: "medium", // 15 stars
    starOpacity: 0.8,
    moonGlow: true,
    ambientLight: "purple-dusk",
  },
  yatsi: {
    colors: ["#0A0E1A", "#141B2E", "#1E2638", "#2A3347"],
    name: "Yatsı",
    atmosphere: "Starlit Night",
    stars: true,
    starDensity: "very-high", // 25 stars
    starOpacity: 0.9,
    moonGlow: true,
    ambientLight: "deep-night",
  },
};

/**
 * Get gradient colors for a specific prayer time
 */
export const getVakitGradient = (prayerName) => {
  const vakitMap = {
    Fajr: "imsak",
    Sunrise: "gunes",
    Dhuhr: "ogle",
    Asr: "ikindi",
    Maghrib: "aksam",
    Isha: "yatsi",
  };

  const vakit = vakitMap[prayerName] || "ogle";
  return skyGradients[vakit];
};

/**
 * Theme-specific color mappings
 */
export const getThemeColors = (isDark = false) => {
  if (isDark) {
    return {
      background: colors.backgroundNight,
      backgroundLight: colors.backgroundNightLight,
      card: colors.backgroundNightCard,
      text: colors.textLight,
      textSecondary: colors.textLightSecondary,
      border: colors.accentGoldDark,
      accent: colors.accentGold,
      shadow: colors.shadowDark,
    };
  }

  return {
    background: colors.backgroundDay,
    backgroundLight: colors.backgroundDayLight,
    card: colors.backgroundDayCard,
    text: colors.textPrimary,
    textSecondary: colors.textSecondary,
    border: colors.accentGoldLight,
    accent: colors.accentGold,
    shadow: colors.shadowLight,
  };
};
