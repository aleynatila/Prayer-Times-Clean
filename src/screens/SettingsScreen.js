import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  I18nManager,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  Dialog,
  Portal,
  RadioButton,
  Snackbar,
  Text,
} from 'react-native-paper';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import BlurViewHeader, { getHeaderHeight } from '../components/BlurViewHeader';
import { SkeletonSettings } from '../components/SkeletonLoader';
import {
  APP_INFO,
  DEFAULT_SETTINGS,
  PRAYER_ORDER,
  STORAGE_KEYS,
} from '../constants/constants';
import { getTheme } from '../constants/theme';
import ThemeContext from '../contexts/ThemeContext';
import { usePrayerTimes } from '../hooks/usePrayerTimes';
import {
  requestNotificationPermissions,
  schedulePrayerNotifications,
  sendTestNotification,
} from '../services/notifications';

/**
 * SettingsScreen Component
 * User preferences and app settings
 */
const SettingsScreen = () => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const { themeMode, setThemeMode } = useContext(ThemeContext) || {
    themeMode: 'system',
    setThemeMode: () => {},
  };
  const theme = getTheme(
    themeMode === 'system' ? colorScheme === 'dark' : themeMode === 'dark',
  );
  const colors = theme.colors;
  const { prayerTimes } = usePrayerTimes();
  const insets = useSafeAreaInsets();

  // Check if current language is RTL
  const isRTL =
    Platform.OS === 'web'
      ? typeof document !== 'undefined' &&
        document.documentElement.dir === 'rtl'
      : I18nManager.isRTL;

  const [settings, setSettings] = useState({
    ...DEFAULT_SETTINGS,
    notificationsEnabled: {
      Fajr: true,
      Dhuhr: true,
      Asr: true,
      Maghrib: true,
      Isha: true,
    },
  });
  const [languageDialogVisible, setLanguageDialogVisible] = useState(false);
  const [themeDialogVisible, setThemeDialogVisible] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const isDark =
    themeMode === 'system' ? colorScheme === 'dark' : themeMode === 'dark';

  // Load settings on mount
  useEffect(() => {
    const initialize = async () => {
      setIsLoadingSettings(true);
      await Promise.all([loadSettings(), loadTheme()]);
      setIsLoadingSettings(false);
    };
    initialize();
  }, [loadSettings, loadTheme]);

  // Schedule notifications when prayer times are loaded
  useEffect(() => {
    const scheduleNotifications = async () => {
      if (prayerTimes && settings) {
        try {
          await schedulePrayerNotifications(prayerTimes, settings);
        } catch (error) {
          console.error('Error scheduling notifications:', error);
        }
      }
    };
    scheduleNotifications();
  }, [prayerTimes, settings]);

  const showSnackbar = message => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const loadTheme = useCallback(async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme && setThemeMode) {
        setThemeMode(savedTheme);
      } else if (setThemeMode) {
        setThemeMode('system');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
      // Fallback to system theme on error
      if (setThemeMode) {
        setThemeMode('system');
      }
    }
  }, [setThemeMode]);

  const loadSettings = useCallback(async () => {
    try {
      const savedSettings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      // Fallback to default settings on error
      setSettings(DEFAULT_SETTINGS);
    }
  }, []);

  const saveSettings = async newSettings => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(newSettings),
      );
      setSettings(newSettings);

      // Update notifications if prayer times are available
      if (prayerTimes) {
        await schedulePrayerNotifications(prayerTimes, newSettings);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      showSnackbar(t('settingsError'));
      throw error; // Re-throw to handle in calling function
    }
  };

  const togglePrayerNotification = async prayerName => {
    try {
      const hasPermission = await requestNotificationPermissions();
      if (!hasPermission) {
        showSnackbar(t('notificationPermissionDenied'));
        return;
      }

      const newSettings = {
        ...settings,
        notificationsEnabled: {
          ...settings.notificationsEnabled,
          [prayerName]: !settings.notificationsEnabled[prayerName],
        },
      };
      await saveSettings(newSettings);
    } catch (error) {
      console.error('Error toggling notification:', error);
      showSnackbar(t('settingsError'));
    }
  };

  const changeLanguage = async lang => {
    try {
      await i18n.changeLanguage(lang);
      await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
      const newSettings = { ...settings, language: lang };
      await saveSettings(newSettings);
      setLanguageDialogVisible(false);

      // Handle RTL for web
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const isRTLLang = lang === 'ar';
        document.documentElement.setAttribute('dir', isRTLLang ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', lang);
        // Note: No reload needed, React will re-render with new direction
      } else if (Platform.OS !== 'web') {
        // Note: RTL layout changes only work on native platforms after restart
        showSnackbar(t('restartRequired'));
      }
    } catch (error) {
      console.error('Error changing language:', error);
      showSnackbar(t('settingsError'));
    }
  };

  const changeTheme = async mode => {
    try {
      if (setThemeMode) {
        setThemeMode(mode);
      }
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, mode);
      const newSettings = { ...settings, theme: mode };
      await saveSettings(newSettings);
      setThemeDialogVisible(false);
    } catch (error) {
      console.error('Error changing theme:', error);
      showSnackbar(t('settingsError'));
    }
  };

  const handleTestNotification = async () => {
    try {
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        await sendTestNotification();
        showSnackbar(t('testNotificationDesc'));
      } else {
        showSnackbar(t('notificationPermissionDenied'));
      }
    } catch (error) {
      console.error('Error sending test notification:', error);
      showSnackbar(t('settingsError'));
    }
  };

  const openPrivacyPolicy = () => {
    Linking.openURL(APP_INFO.privacyPolicyUrl);
  };

  return (
    <View style={styles.container}>
      {/* Atmospheric Background */}
      <LinearGradient
        colors={
          isDark
            ? ['#1A1D24', '#242830', '#1E2331']
            : ['#F7F3ED', '#FFF9F0', '#FFFCF7']
        }
        style={styles.backgroundGradient}
      />

      {/* Floating Blur Header */}
      <BlurViewHeader title={t('settings')} isDark={isDark} />

      {isLoadingSettings ? (
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <View
            style={[
              styles.scrollContent,
              { paddingTop: getHeaderHeight(insets.top) + 20 },
            ]}
          >
            <SkeletonSettings isDark={isDark} />
          </View>
        </SafeAreaView>
      ) : (
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: getHeaderHeight(insets.top) + 20 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Notifications Section */}
            <View style={styles.section}>
              <View
                style={[
                  styles.sectionHeader,
                  {
                    backgroundColor: isDark
                      ? colors.surfaceVariant
                      : colors.cardElevated,
                  },
                ]}
              >
                <Icon name="bell-ring" size={20} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('notifications')}
                </Text>
              </View>

              <View style={styles.sectionContent}>
                {PRAYER_ORDER.filter(p => p !== 'Sunrise').map(prayerName => (
                  <TouchableOpacity
                    key={prayerName}
                    style={[
                      styles.card,
                      {
                        backgroundColor: isDark ? colors.card : colors.surface,
                      },
                    ]}
                    activeOpacity={0.7}
                    onPress={() => togglePrayerNotification(prayerName)}
                  >
                    <View
                      style={[
                        styles.cardContent,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.cardLeft,
                          isRTL &&
                            Platform.OS === 'web' && {
                              flexDirection: 'row-reverse',
                            },
                        ]}
                      >
                        <View
                          style={[
                            styles.iconCircle,
                            { backgroundColor: colors.primary + '20' },
                          ]}
                        >
                          <Icon
                            name="mosque"
                            size={20}
                            color={colors.primary}
                          />
                        </View>
                        <View style={styles.cardText}>
                          <Text
                            style={[styles.cardTitle, { color: colors.text }]}
                          >
                            {t(`prayers.${prayerName}`)}
                          </Text>
                          <Text
                            style={[
                              styles.cardSubtitle,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {t('enableNotification')}
                          </Text>
                        </View>
                      </View>
                      <Switch
                        value={
                          settings?.notificationsEnabled?.[prayerName] || false
                        }
                        onValueChange={() =>
                          togglePrayerNotification(prayerName)
                        }
                        trackColor={{
                          false: colors.border,
                          true: colors.primary + '60',
                        }}
                        thumbColor={
                          settings?.notificationsEnabled?.[prayerName]
                            ? colors.primary
                            : colors.textSecondary
                        }
                        ios_backgroundColor={colors.border}
                      />
                    </View>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  style={[
                    styles.card,
                    styles.testCard,
                    {
                      backgroundColor: isDark
                        ? colors.surfaceVariant
                        : colors.cardElevated,
                      borderColor: colors.accent + '40',
                    },
                  ]}
                  activeOpacity={0.7}
                  onPress={handleTestNotification}
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.accent + '20' },
                        ]}
                      >
                        <Icon
                          name="bell-check"
                          size={20}
                          color={colors.accent}
                        />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('testNotification')}
                        </Text>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {t('testNotificationDesc')}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Appearance Section */}
            <View style={styles.section}>
              <View
                style={[
                  styles.sectionHeader,
                  {
                    backgroundColor: isDark
                      ? colors.surfaceVariant
                      : colors.cardElevated,
                  },
                ]}
              >
                <Icon name="palette" size={20} color={colors.secondary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('appearance')}
                </Text>
              </View>

              <View style={styles.sectionContent}>
                <TouchableOpacity
                  style={[
                    styles.card,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setThemeDialogVisible(true)}
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.secondary + '20' },
                        ]}
                      >
                        <Icon
                          name="theme-light-dark"
                          size={20}
                          color={colors.secondary}
                        />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('theme')}
                        </Text>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {t(`themes.${themeMode}`)}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.card,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setLanguageDialogVisible(true)}
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.secondary + '20' },
                        ]}
                      >
                        <Icon
                          name="translate"
                          size={20}
                          color={colors.secondary}
                        />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('language')}
                        </Text>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {settings?.language === 'tr'
                            ? 'Türkçe'
                            : settings?.language === 'ar'
                            ? 'العربية'
                            : 'English'}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* About Section */}
            <View style={styles.section}>
              <View
                style={[
                  styles.sectionHeader,
                  {
                    backgroundColor: isDark
                      ? colors.surfaceVariant
                      : colors.cardElevated,
                  },
                ]}
              >
                <Icon name="information" size={20} color={colors.accent} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('about')}
                </Text>
              </View>

              <View style={styles.sectionContent}>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.accent + '20' },
                        ]}
                      >
                        <Icon
                          name="information"
                          size={20}
                          color={colors.accent}
                        />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('version')}
                        </Text>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {APP_INFO.version}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    styles.card,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                  activeOpacity={0.7}
                  onPress={openPrivacyPolicy}
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.accent + '20' },
                        ]}
                      >
                        <Icon
                          name="shield-check"
                          size={20}
                          color={colors.accent}
                        />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('privacyPolicy')}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.card,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                  activeOpacity={0.7}
                  onPress={() =>
                    Linking.openURL(`mailto:${APP_INFO.supportEmail}`)
                  }
                >
                  <View
                    style={[
                      styles.cardContent,
                      isRTL &&
                        Platform.OS === 'web' && {
                          flexDirection: 'row-reverse',
                        },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardLeft,
                        isRTL &&
                          Platform.OS === 'web' && {
                            flexDirection: 'row-reverse',
                          },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconCircle,
                          { backgroundColor: colors.accent + '20' },
                        ]}
                      >
                        <Icon name="email" size={20} color={colors.accent} />
                      </View>
                      <View style={styles.cardText}>
                        <Text
                          style={[styles.cardTitle, { color: colors.text }]}
                        >
                          {t('support')}
                        </Text>
                        <Text
                          style={[
                            styles.cardSubtitle,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {APP_INFO.supportEmail}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={24}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Icon
                name="heart"
                size={16}
                color={colors.primary}
                style={styles.heartIcon}
              />
              <Text
                style={[styles.footerText, { color: colors.textSecondary }]}
              >
                {t('madeWithLove')}
              </Text>
            </View>

            {/* Bottom padding for floating tab bar */}
            <View style={{ height: 100 }} />
          </ScrollView>
        </SafeAreaView>
      )}

      {/* Language Dialog */}
      <Portal>
        <Dialog
          visible={languageDialogVisible}
          onDismiss={() => setLanguageDialogVisible(false)}
          style={{
            backgroundColor: isDark ? colors.surface : colors.background,
          }}
        >
          <Dialog.Title style={{ color: colors.text }}>
            {t('selectLanguage')}
          </Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={changeLanguage}
              value={settings?.language || 'tr'}
            >
              <Pressable
                style={styles.radioItem}
                onPress={() => changeLanguage('ar')}
              >
                <RadioButton.Android
                  value="ar"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  العربية
                </Text>
              </Pressable>
              <Pressable
                style={styles.radioItem}
                onPress={() => changeLanguage('tr')}
              >
                <RadioButton.Android
                  value="tr"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  Türkçe
                </Text>
              </Pressable>
              <Pressable
                style={styles.radioItem}
                onPress={() => changeLanguage('en')}
              >
                <RadioButton.Android
                  value="en"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  English
                </Text>
              </Pressable>
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Pressable onPress={() => setLanguageDialogVisible(false)}>
              <Text
                style={[styles.dialogButton, { color: colors.textSecondary }]}
              >
                {t('cancel')}
              </Text>
            </Pressable>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Theme Dialog */}
      <Portal>
        <Dialog
          visible={themeDialogVisible}
          onDismiss={() => setThemeDialogVisible(false)}
          style={{
            backgroundColor: isDark ? colors.surface : colors.background,
          }}
        >
          <Dialog.Title style={{ color: colors.text }}>
            {t('selectTheme')}
          </Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group onValueChange={changeTheme} value={themeMode}>
              <Pressable
                style={styles.radioItem}
                onPress={() => changeTheme('light')}
              >
                <RadioButton.Android
                  value="light"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  {t('themes.light')}
                </Text>
              </Pressable>
              <Pressable
                style={styles.radioItem}
                onPress={() => changeTheme('dark')}
              >
                <RadioButton.Android
                  value="dark"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  {t('themes.dark')}
                </Text>
              </Pressable>
              <Pressable
                style={styles.radioItem}
                onPress={() => changeTheme('system')}
              >
                <RadioButton.Android
                  value="system"
                  color={colors.primary}
                  uncheckedColor={colors.textSecondary}
                />
                <Text style={[styles.radioLabel, { color: colors.text }]}>
                  {t('themes.system')}
                </Text>
              </Pressable>
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Pressable onPress={() => setThemeDialogVisible(false)}>
              <Text
                style={[styles.dialogButton, { color: colors.textSecondary }]}
              >
                {t('cancel')}
              </Text>
            </Pressable>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Snackbar for notifications */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={{
          backgroundColor: isDark ? colors.surfaceVariant : colors.surface,
          ...(isRTL && Platform.OS === 'web'
            ? { flexDirection: 'row-reverse' }
            : {}),
        }}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
          textColor: colors.primary,
        }}
      >
        <Text style={{ color: colors.text }}>{snackbarMessage}</Text>
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    ...(Platform.OS === 'web' ? {} : { gap: 12 }),
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
    ...(Platform.OS === 'web' ? { marginTop: 12 } : {}),
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120, // Space for tab bar
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    ...(Platform.OS === 'web' ? {} : { gap: 10 }),
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
    ...(Platform.OS === 'web' ? { marginLeft: 10, marginRight: 10 } : {}),
  },
  sectionContent: {
    ...(Platform.OS === 'web' ? {} : { gap: 10 }),
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          marginBottom: 10,
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 3,
        }),
  },
  testCard: {
    borderWidth: 1,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    ...(Platform.OS === 'web' ? {} : { gap: 14 }),
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { marginRight: 14 } : {}),
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    ...(Platform.OS === 'web' ? {} : { gap: 6 }),
  },
  heartIcon: {
    marginTop: -2,
    ...(Platform.OS === 'web' ? { marginLeft: 3, marginRight: 3 } : {}),
  },
  footerText: {
    fontSize: 13,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioLabel: {
    fontSize: 16,
    marginLeft: 8,
  },
  dialogButton: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

export default SettingsScreen;
