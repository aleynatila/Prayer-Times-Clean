import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import i18n from 'i18next';
import { useEffect, useState } from 'react';
import { initReactI18next } from 'react-i18next';
import { Platform, StatusBar, useColorScheme } from 'react-native';
import {
  MD3DarkTheme,
  MD3LightTheme,
  Provider as PaperProvider,
} from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import QiblaScreen from './src/screens/QiblaScreen';
import QuoteScreen from './src/screens/QuoteScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Components
import OrbitTabBar from './src/components/OrbitTabBar';

// Config
import { STORAGE_KEYS } from './src/constants/constants';
import { getTheme } from './src/constants/theme';

// Translations
import ar from './src/locales/ar.json';
import en from './src/locales/en.json';
import tr from './src/locales/tr.json';

// Utils
import { detectLanguage, isRTL } from './src/utils/languageDetector';

// Theme context
import { AuthProvider } from './src/contexts/AuthContext';
import ThemeContext from './src/contexts/ThemeContext';

// Enable native screens for better performance
enableScreens();

// Initialize i18n with fallback language
i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    tr: { translation: tr },
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: 'en', // Start with English, will be updated
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

const Tab = createBottomTabNavigator();

// Move component definitions outside of render
const renderTabBar = (props: any, isDark: boolean) => (
  <OrbitTabBar {...props} isDark={isDark} />
);

const getTabBarIcon = (
  routeName: string,
  focused: boolean,
  color: string,
  size: number,
) => {
  let iconName: string = 'help-circle';

  if (routeName === 'Home') {
    iconName = focused ? 'clock' : 'clock-outline';
  } else if (routeName === 'Qibla') {
    iconName = focused ? 'compass' : 'compass-outline';
  } else if (routeName === 'Quote') {
    iconName = focused
      ? 'book-open-page-variant'
      : 'book-open-page-variant-outline';
  } else if (routeName === 'Settings') {
    iconName = focused ? 'cog' : 'cog-outline';
  }

  return <Icon name={iconName} size={size} color={color} />;
};

export default function App() {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system');
  const [isReady, setIsReady] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  // Determine if dark mode is active
  const isDark =
    themeMode === 'system'
      ? systemColorScheme === 'dark'
      : themeMode === 'dark';

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    console.log('[App] Starting initialization...');

    // Step 1: Web RTL Setup
    try {
      if (
        Platform.OS === 'web' &&
        typeof (globalThis as any).document !== 'undefined'
      ) {
        const savedLanguage = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
        const langToUse = savedLanguage || detectLanguage();
        const shouldBeRTL = isRTL(langToUse);
        (globalThis as any).document.documentElement.setAttribute(
          'dir',
          shouldBeRTL ? 'rtl' : 'ltr',
        );
        (globalThis as any).document.documentElement.setAttribute(
          'lang',
          langToUse,
        );
      }
    } catch (error) {
      console.error('[App] Error setting RTL:', error);
    }

    // Step 2: Load Preferences
    let savedTheme = null;
    let savedLanguage = null;
    let launchCount = null;
    let onboardingCompleted = null;

    try {
      console.log('[App] Loading preferences...');
      savedTheme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      savedLanguage = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
      launchCount = await AsyncStorage.getItem(STORAGE_KEYS.APP_LAUNCH_COUNT);
      onboardingCompleted = await AsyncStorage.getItem(
        STORAGE_KEYS.ONBOARDING_COMPLETED,
      );
      console.log('[App] Preferences loaded:', {
        savedTheme,
        savedLanguage,
        launchCount,
        onboardingCompleted,
      });
    } catch (error) {
      console.error('[App] Error loading preferences:', error);
    }

    // Step 3: Apply Theme
    try {
      if (savedTheme) {
        setThemeMode(savedTheme);
      }
    } catch (error) {
      console.error('[App] Error applying theme:', error);
    }

    // Step 4: Apply Language
    try {
      if (savedLanguage) {
        i18n.changeLanguage(savedLanguage);
        setCurrentLanguage(savedLanguage);
      } else {
        const detectedLang = detectLanguage();
        console.log('[App] Auto-detected language:', detectedLang);
        i18n.changeLanguage(detectedLang);
        setCurrentLanguage(detectedLang);
        await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, detectedLang);
      }
    } catch (error) {
      console.error('[App] Error applying language:', error);
    }

    // Step 5: Check Onboarding
    try {
      const currentCount = parseInt(launchCount || '0', 10);
      const newCount = currentCount + 1;
      await AsyncStorage.setItem(
        STORAGE_KEYS.APP_LAUNCH_COUNT,
        newCount.toString(),
      );

      if (!onboardingCompleted) {
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('[App] Error checking onboarding:', error);
    }

    // Step 6: Set Ready
    console.log('[App] Initialization complete!');
    setIsReady(true);
  };

  // Set document direction for RTL on web
  useEffect(() => {
    if (
      Platform.OS === 'web' &&
      typeof (globalThis as any).document !== 'undefined' &&
      currentLanguage
    ) {
      const doc = (globalThis as any).document;
      const isCurrentRTL = isRTL(currentLanguage);
      const currentDir = doc.documentElement.getAttribute('dir');
      const newDir = isCurrentRTL ? 'rtl' : 'ltr';

      if (currentDir !== newDir) {
        doc.documentElement.setAttribute('dir', newDir);
        doc.documentElement.setAttribute('lang', currentLanguage);
      }
    }
  }, [currentLanguage]);

  const theme = getTheme(isDark);

  if (!isReady) {
    return null;
  }

  if (showOnboarding) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
      </SafeAreaProvider>
    );
  }

  // Custom Paper theme with our colors
  const paperTheme = {
    ...(isDark ? MD3DarkTheme : MD3LightTheme),
    colors: {
      ...(isDark ? MD3DarkTheme.colors : MD3LightTheme.colors),
      primary: theme.colors.primary,
      primaryContainer: theme.colors.surfaceVariant,
      secondary: theme.colors.secondary,
      secondaryContainer: theme.colors.surfaceVariant,
      background: theme.colors.background,
      surface: theme.colors.surface,
      surfaceVariant: theme.colors.surfaceVariant,
      error: theme.colors.error,
      onPrimary: isDark ? '#1A1D24' : '#FFFFFF',
      onSecondary: isDark ? '#1A1D24' : '#FFFFFF',
      onBackground: theme.colors.text,
      onSurface: theme.colors.text,
      onSurfaceVariant: theme.colors.textSecondary,
      outline: theme.colors.border,
      elevation: {
        level0: 'transparent',
        level1: theme.colors.surface,
        level2: theme.colors.surfaceVariant,
        level3: theme.colors.cardElevated,
        level4: theme.colors.cardElevated,
        level5: theme.colors.cardElevated,
      },
    },
  };

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeContext.Provider value={{ themeMode, setThemeMode }}>
          <PaperProvider theme={paperTheme}>
            <StatusBar
              barStyle={isDark ? 'light-content' : 'dark-content'}
              backgroundColor={theme.colors.background}
            />
            <NavigationContainer
              theme={{
                dark: isDark,
                colors: {
                  primary: theme.colors.primary,
                  background: theme.colors.background,
                  card: theme.colors.card,
                  text: theme.colors.text,
                  border: theme.colors.border,
                  notification: theme.colors.notification,
                },
                fonts: {
                  regular: {
                    fontFamily: 'System',
                    fontWeight: '400',
                  },
                  medium: {
                    fontFamily: 'System',
                    fontWeight: '500',
                  },
                  bold: {
                    fontFamily: 'System',
                    fontWeight: '700',
                  },
                  heavy: {
                    fontFamily: 'System',
                    fontWeight: '800',
                  },
                },
              }}
            >
              <Tab.Navigator
                tabBar={props => renderTabBar(props, isDark)}
                screenOptions={({ route }) => ({
                  tabBarIcon: ({ focused, color, size }) =>
                    getTabBarIcon(route.name, focused, color, size),
                  tabBarActiveTintColor: '#C1A45A',
                  tabBarInactiveTintColor: isDark ? '#C9C3B5' : '#5D4E4E',
                  headerShown: false,
                })}
              >
                <Tab.Screen
                  name="Home"
                  component={HomeScreen}
                  options={{
                    title: i18n.t('home'),
                    tabBarLabel: i18n.t('home'),
                  }}
                />
                <Tab.Screen
                  name="Qibla"
                  component={QiblaScreen}
                  options={{
                    title: i18n.t('qibla'),
                    tabBarLabel: i18n.t('qibla'),
                  }}
                />
                <Tab.Screen
                  name="Quote"
                  component={QuoteScreen}
                  options={{
                    title: i18n.t('quote'),
                    tabBarLabel: i18n.t('quote'),
                  }}
                />
                <Tab.Screen
                  name="Settings"
                  component={SettingsScreen}
                  options={{
                    title: i18n.t('settings'),
                    tabBarLabel: i18n.t('settings'),
                  }}
                />
              </Tab.Navigator>
            </NavigationContainer>
          </PaperProvider>
        </ThemeContext.Provider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
