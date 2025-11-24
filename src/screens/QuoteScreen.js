import { FlashList } from '@shopify/flash-list';
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Animated,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import RNFS from 'react-native-fs';
import LinearGradient from 'react-native-linear-gradient';
import { Text } from 'react-native-paper';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import RNShare from 'react-native-share';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { captureRef } from 'react-native-view-shot';
import BlurViewHeader, { getHeaderHeight } from '../components/BlurViewHeader';
import IslamicPattern from '../components/IslamicPattern';
import { getTheme } from '../constants/theme';
import ThemeContext from '../contexts/ThemeContext';
import {
  formatQuoteForSharing,
  getAllQuotes,
  getQuoteOfDay,
  refreshQuote,
} from '../services/quotes';

/**
 * QuoteScreen Component
 * Daily Islamic quotes and prayers with sharing capability
 */
const QuoteScreen = () => {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const { themeMode } = useContext(ThemeContext) || {};
  const isDark =
    themeMode === 'system' ? colorScheme === 'dark' : themeMode === 'dark';
  const theme = getTheme(isDark);
  const colors = theme.colors;
  const insets = useSafeAreaInsets();

  const [quote, setQuote] = useState(null);
  const [allQuotes, setAllQuotes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBackground, setSelectedBackground] = useState('gradient1');
  const [showBackgroundModal, setShowBackgroundModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const quoteCardRef = useRef(null);
  const storyViewRef = useRef(null);

  const loadQuote = useCallback(async () => {
    const dailyQuote = await getQuoteOfDay(i18n.language);
    setQuote(dailyQuote);
  }, [i18n.language]);

  const loadAllQuotes = useCallback(() => {
    const quotes = getAllQuotes(i18n.language);
    setAllQuotes(quotes);
  }, [i18n.language]);

  useEffect(() => {
    loadQuote();
    loadAllQuotes();
  }, [loadQuote, loadAllQuotes]);

  useEffect(() => {
    if (quote) {
      // Fade in animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
    }
  }, [quote, fadeAnim, scaleAnim]);

  const handleRefresh = async () => {
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.9);
    const newQuote = await refreshQuote(i18n.language);
    setQuote(newQuote);
  };

  const handleShare = async () => {
    if (!quote) return;

    try {
      const message = formatQuoteForSharing(quote);
      await RNShare.open({
        message,
      });
    } catch (error) {
      console.error('Error sharing quote:', error);
    }
  };

  const handleShareAsStory = async () => {
    if (!quote) return;

    // Show background selection modal
    setShowBackgroundModal(true);
  };

  const handleConfirmShareStory = async () => {
    if (!storyViewRef.current) return;

    // Close modal
    setShowBackgroundModal(false);

    // Web platform doesn't support view-shot capture
    if (Platform.OS === 'web') {
      Alert.alert(
        t('notice') || 'Notice',
        t('storyFeatureNotAvailableWeb') ||
          'Story sharing is not available on web. Please use the mobile app for this feature.',
      );
      return;
    }

    try {
      // Small delay to let modal close
      await new Promise(resolve => setTimeout(resolve, 300));

      // Capture the full story view as image (1080x1920)
      const uri = await captureRef(storyViewRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      // Share the image using react-native-share
      await RNShare.open({
        url: `file://${uri}`,
        type: 'image/png',
        title: t('shareQuote') || 'Share Quote',
      });

      // Clean up - delete the temporary file
      await RNFS.unlink(uri);
    } catch (error) {
      console.error('Error sharing story:', error);
      Alert.alert(
        t('error'),
        t('shareError') || 'Failed to share. Please try again.',
      );
    }
  };

  const getCategoryIcon = category => {
    switch (category) {
      case 'quran':
        return 'book-open-variant';
      case 'hadith':
        return 'account-voice';
      case 'prayer':
        return 'hands-pray';
      default:
        return 'star';
    }
  };

  const getCategoryColor = category => {
    switch (category) {
      case 'quran':
        return colors.primary;
      case 'hadith':
        return colors.secondary;
      case 'prayer':
        return colors.accent;
      default:
        return colors.textSecondary;
    }
  };

  const getStoryBackground = backgroundId => {
    const backgrounds = {
      gradient1: {
        colors: ['#1A4B3F', '#2D6A5C', '#1A4B3F'],
        pattern: true,
        image: null,
        name: 'Emerald',
      },
      gradient2: {
        colors: ['#2C3E50', '#34495E', '#2C3E50'],
        pattern: true,
        image: null,
        name: 'Night',
      },
      gradient3: {
        colors: ['#4A148C', '#6A1B9A', '#4A148C'],
        pattern: true,
        image: null,
        name: 'Royal',
      },
      gradient4: {
        colors: ['#B8860B', '#DAA520', '#B8860B'],
        pattern: true,
        image: null,
        name: 'Gold',
      },
      gradient5: {
        colors: ['#1A1D24', '#2D3139', '#1A1D24'],
        pattern: true,
        image: null,
        name: 'Dark',
      },
      gradient6: {
        colors: ['#8B4513', '#A0522D', '#8B4513'],
        pattern: true,
        image: null,
        name: 'Earth',
      },
      kaaba: {
        colors: ['#1A1A1A', '#2D2D2D', '#1A1A1A'],
        pattern: false,
        image:
          'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=1080&q=80', // Kaaba image
        name: 'Kaaba',
      },
      mosque: {
        colors: ['#1E3A5F', '#2E5A8F', '#1E3A5F'],
        pattern: false,
        image:
          'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=1080&q=80', // Mosque image
        name: 'Mosque',
      },
      crescent: {
        colors: ['#0F2027', '#203A43', '#2C5364'],
        pattern: false,
        image:
          'https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=1080&q=80', // Moon/Night sky
        name: 'Moon',
      },
    };
    return backgrounds[backgroundId] || backgrounds.gradient1;
  };

  const categories = useMemo(
    () => [
      { id: 'all', label: t('categories.all'), icon: 'view-grid' },
      { id: 'quran', label: t('categories.quran'), icon: 'book-open-variant' },
      { id: 'hadith', label: t('categories.hadith'), icon: 'account-voice' },
      { id: 'prayer', label: t('categories.prayer'), icon: 'hands-pray' },
    ],
    [t],
  );

  const filteredQuotes = useMemo(
    () =>
      selectedCategory === 'all'
        ? allQuotes
        : allQuotes.filter(q => q.category === selectedCategory),
    [selectedCategory, allQuotes],
  );

  if (!quote) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={isDark ? ['#1A1D24', '#242830'] : ['#F7F3ED', '#FFF9F0']}
          style={styles.backgroundGradient}
        />
        <Text style={{ color: colors.text }}>{t('loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hidden Story View for Capture (1080x1920) */}
      <View style={styles.storyViewContainer}>
        <View ref={storyViewRef} style={styles.storyView} collapsable={false}>
          <LinearGradient
            colors={getStoryBackground(selectedBackground).colors}
            style={styles.storyGradient}
          >
            {/* Islamic Pattern for Story */}
            {getStoryBackground(selectedBackground).pattern && (
              <View style={styles.storyPattern}>
                <IslamicPattern isDark={true} variant="mandala" />
              </View>
            )}

            {/* Background Image for Special Backgrounds */}
            {getStoryBackground(selectedBackground).image && (
              <Image
                source={{ uri: getStoryBackground(selectedBackground).image }}
                style={styles.storyBackgroundImage}
                resizeMode="cover"
              />
            )}

            {/* Story Content */}
            <View style={styles.storyContent}>
              {/* Category Badge */}
              <View style={styles.storyCategoryBadge}>
                <Icon
                  name={getCategoryIcon(quote?.category)}
                  size={24}
                  color="#FFF"
                />
                <Text style={styles.storyCategoryText}>
                  {t(`categories.${quote?.category}`)}
                </Text>
              </View>

              {/* Quote */}
              <View style={styles.storyQuoteContent}>
                <Icon
                  name="format-quote-open"
                  size={48}
                  color="rgba(255, 255, 255, 0.3)"
                  style={styles.storyQuoteIcon}
                />
                <Text style={styles.storyQuoteText}>{quote?.text}</Text>
                <Icon
                  name="format-quote-close"
                  size={48}
                  color="rgba(255, 255, 255, 0.3)"
                  style={styles.storyQuoteIconEnd}
                />
              </View>

              {/* Source */}
              <View style={styles.storySourceLine}>
                <View style={styles.storySourceDivider} />
                <Text style={styles.storySourceText}>{quote?.source}</Text>
              </View>

              {/* App Branding */}
              <View style={styles.storyBranding}>
                <Icon name="star-four-points" size={20} color="#FFD700" />
                <Text style={styles.storyBrandingText}>Prayer Times</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>

      {/* Atmospheric Background with Gradient */}
      <LinearGradient
        colors={
          isDark
            ? ['#1A1D24', '#242830', '#1E2331']
            : ['#FFF9F0', '#FFFCF7', '#F7EFE5']
        }
        style={styles.backgroundGradient}
      />

      {/* Islamic Geometric Pattern Overlay */}
      <View style={styles.patternContainer}>
        <IslamicPattern isDark={isDark} variant="mandala" />
      </View>

      {/* Floating Blur Header */}
      <BlurViewHeader title={t('quoteOfDay')} isDark={isDark} />

      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: getHeaderHeight(insets.top) + 20 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Quote of the Day Card */}
          <View style={styles.quoteCardWrapper}>
            <Animated.View
              ref={quoteCardRef}
              style={[
                styles.quoteCard,
                {
                  backgroundColor: isDark ? colors.card : colors.surface,
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              {/* Islamic Pattern Background for Story */}
              <View style={styles.storyPatternContainer}>
                <IslamicPattern isDark={isDark} variant="mandala" />
              </View>

              {/* Category Badge */}
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: getCategoryColor(quote.category) + '20' },
                ]}
              >
                <Icon
                  name={getCategoryIcon(quote.category)}
                  size={18}
                  color={getCategoryColor(quote.category)}
                />
                <Text
                  style={[
                    styles.categoryText,
                    { color: getCategoryColor(quote.category) },
                  ]}
                >
                  {t(`categories.${quote.category}`)}
                </Text>
              </View>

              {/* Quote Text */}
              <View style={styles.quoteContent}>
                <Icon
                  name="format-quote-open"
                  size={32}
                  color={colors.primary + '30'}
                  style={styles.quoteIcon}
                />
                <Text style={[styles.quoteText, { color: colors.text }]}>
                  {quote.text}
                </Text>
                <Icon
                  name="format-quote-close"
                  size={32}
                  color={colors.primary + '30'}
                  style={styles.quoteIconEnd}
                />
              </View>

              {/* Source */}
              <View style={styles.sourceLine}>
                <View
                  style={[
                    styles.sourceDivider,
                    { backgroundColor: colors.primary },
                  ]}
                />
                <Text
                  style={[styles.sourceText, { color: colors.textSecondary }]}
                >
                  {quote.source}
                </Text>
              </View>
            </Animated.View>

            {/* Action Buttons - Outside capture view */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: colors.primary + '15' },
                ]}
                onPress={handleRefresh}
                activeOpacity={0.7}
              >
                <Icon name="refresh" size={22} color={colors.primary} />
                <Text
                  style={[styles.actionButtonText, { color: colors.primary }]}
                >
                  {t('refresh')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: colors.secondary + '15' },
                ]}
                onPress={handleShare}
                activeOpacity={0.7}
              >
                <Icon name="share-variant" size={22} color={colors.secondary} />
                <Text
                  style={[styles.actionButtonText, { color: colors.secondary }]}
                >
                  {t('share')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.storyButton,
                  { backgroundColor: colors.accent },
                ]}
                onPress={handleShareAsStory}
                activeOpacity={0.7}
              >
                <Icon name="instagram" size={22} color="#FFF" />
                <Text style={[styles.actionButtonText, { color: '#FFF' }]}>
                  {t('story')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Category Filter */}
          <View style={styles.categoryFilter}>
            <Text style={[styles.filterTitle, { color: colors.text }]}>
              {t('browseQuotes')}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : isDark
                          ? colors.surfaceVariant
                          : colors.cardElevated,
                      borderColor:
                        selectedCategory === cat.id
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={cat.icon}
                    size={18}
                    color={
                      selectedCategory === cat.id
                        ? '#FFF'
                        : colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color:
                          selectedCategory === cat.id
                            ? '#FFF'
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Quote List - Optimized with FlashList */}
          <View style={styles.quoteList}>
            <FlashList
              data={filteredQuotes}
              estimatedItemSize={80}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item: q }) => (
                <View
                  style={[
                    styles.quoteListItem,
                    { backgroundColor: isDark ? colors.card : colors.surface },
                  ]}
                >
                  <View
                    style={[
                      styles.quoteListBadge,
                      { backgroundColor: getCategoryColor(q.category) },
                    ]}
                  >
                    <Icon
                      name={getCategoryIcon(q.category)}
                      size={14}
                      color="#FFF"
                    />
                  </View>
                  <View style={styles.quoteListContent}>
                    <Text
                      style={[styles.quoteListText, { color: colors.text }]}
                      numberOfLines={2}
                    >
                      {q.text}
                    </Text>
                    <Text
                      style={[
                        styles.quoteListSource,
                        { color: colors.textSecondary },
                      ]}
                    >
                      — {q.source}
                    </Text>
                  </View>
                </View>
              )}
            />
          </View>

          {/* Bottom padding for floating tab bar */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Full Screen Background Selection */}
      <Modal
        visible={showBackgroundModal}
        animationType="slide"
        onRequestClose={() => setShowBackgroundModal(false)}
      >
        <View
          style={[
            styles.fullScreenModal,
            { backgroundColor: isDark ? colors.background : colors.surface },
          ]}
        >
          {/* Header */}
          <SafeAreaView style={styles.fullScreenHeader}>
            <TouchableOpacity
              onPress={() => setShowBackgroundModal(false)}
              style={styles.backButton}
            >
              <Icon name="arrow-left" size={28} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.fullScreenTitle, { color: colors.text }]}>
              {t('selectBackground') || 'Select Background'}
            </Text>
            <View style={{ width: 28 }} />
          </SafeAreaView>

          {/* Story Preview - Centered */}
          <View style={styles.fullScreenPreviewContainer}>
            <View style={styles.fullScreenPreview}>
              <LinearGradient
                colors={getStoryBackground(selectedBackground).colors}
                style={styles.fullScreenPreviewGradient}
              >
                {/* Islamic Pattern */}
                {getStoryBackground(selectedBackground).pattern && (
                  <View style={styles.fullScreenPreviewPattern}>
                    <IslamicPattern isDark={true} variant="mandala" />
                  </View>
                )}

                {/* Background Image for Special Backgrounds */}
                {getStoryBackground(selectedBackground).image && (
                  <Image
                    source={{
                      uri: getStoryBackground(selectedBackground).image,
                    }}
                    style={styles.fullScreenPreviewBackgroundImage}
                    resizeMode="cover"
                  />
                )}

                {/* Story Content */}
                <View style={styles.fullScreenPreviewContent}>
                  {/* Category Badge */}
                  <View style={styles.fullScreenCategoryBadge}>
                    <Icon
                      name={getCategoryIcon(quote?.category)}
                      size={16}
                      color="#FFF"
                    />
                    <Text style={styles.fullScreenCategoryText}>
                      {t(`categories.${quote?.category}`)}
                    </Text>
                  </View>

                  {/* Quote Icon */}
                  <Icon
                    name="format-quote-open"
                    size={32}
                    color="rgba(255, 255, 255, 0.3)"
                    style={{ marginBottom: 16 }}
                  />

                  {/* Quote Text */}
                  <Text style={styles.fullScreenQuoteText} numberOfLines={6}>
                    {quote?.text}
                  </Text>

                  {/* Source */}
                  <View style={styles.fullScreenSourceLine}>
                    <View style={styles.fullScreenSourceDivider} />
                    <Text style={styles.fullScreenSourceText} numberOfLines={1}>
                      {quote?.source}
                    </Text>
                  </View>

                  {/* App Branding */}
                  <View style={styles.fullScreenBranding}>
                    <Icon name="star-four-points" size={14} color="#FFD700" />
                    <Text style={styles.fullScreenBrandingText}>
                      Prayer Times
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          </View>

          {/* Background Options - Horizontal Scroll */}
          <View style={styles.fullScreenOptionsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.fullScreenOptions}
            >
              {[
                'gradient1',
                'gradient2',
                'gradient3',
                'gradient4',
                'gradient5',
                'gradient6',
                'kaaba',
                'mosque',
                'crescent',
              ].map(bg => {
                const bgData = getStoryBackground(bg);
                return (
                  <TouchableOpacity
                    key={bg}
                    style={[
                      styles.fullScreenOption,
                      selectedBackground === bg &&
                        styles.fullScreenOptionSelected,
                    ]}
                    onPress={() => setSelectedBackground(bg)}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={bgData.colors}
                      style={styles.fullScreenOptionGradient}
                    >
                      {/* Background Image Thumbnail */}
                      {bgData.image && (
                        <Image
                          source={{ uri: bgData.image }}
                          style={styles.fullScreenOptionImage}
                          resizeMode="cover"
                        />
                      )}

                      {/* Check mark for selected */}
                      {selectedBackground === bg && (
                        <View style={styles.fullScreenOptionCheck}>
                          <Icon name="check-circle" size={24} color="#FFD700" />
                        </View>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Share Button - Fixed at Bottom */}
          <SafeAreaView style={styles.fullScreenFooter} edges={['bottom']}>
            <TouchableOpacity
              style={[
                styles.fullScreenShareButton,
                { backgroundColor: colors.accent },
              ]}
              onPress={handleConfirmShareStory}
              activeOpacity={0.7}
            >
              <Icon name="instagram" size={24} color="#FFF" />
              <Text style={styles.fullScreenShareButtonText}>
                {t('shareToStory') || 'Share to Story'}
              </Text>
            </TouchableOpacity>
          </SafeAreaView>
        </View>
      </Modal>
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120, // Space for tab bar
  },
  quoteCardWrapper: {
    marginBottom: 24,
  },
  quoteCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 5,
        }),
  },
  storyPatternContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.3,
    zIndex: 0,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
    gap: 6,
    zIndex: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  quoteContent: {
    marginBottom: 20,
    zIndex: 1,
  },
  quoteIcon: {
    marginBottom: 8,
    opacity: 0.3,
  },
  quoteIconEnd: {
    alignSelf: 'flex-end',
    marginTop: 8,
    opacity: 0.3,
  },
  quoteText: {
    fontSize: 20,
    lineHeight: 32,
    fontWeight: '500',
    textAlign: 'center',
    fontStyle: 'italic',
    ...(Platform.OS !== 'web' && { fontFamily: 'Amiri-Regular' }),
  },
  sourceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
    gap: 12,
    zIndex: 1,
  },
  sourceDivider: {
    width: 40,
    height: 2,
    borderRadius: 1,
  },
  sourceText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  storyButton: {
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 3,
        }),
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  categoryFilter: {
    marginBottom: 20,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  categoryScroll: {
    marginHorizontal: -4,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginHorizontal: 4,
    gap: 6,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  quoteList: {
    height: 500, // Required for FlashList
  },
  quoteListItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    gap: 12,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.06)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
          elevation: 2,
        }),
  },
  quoteListBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  quoteListContent: {
    flex: 1,
  },
  quoteListText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  quoteListSource: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  patternContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  // Story View Styles (Hidden, for capture only)
  storyViewContainer: {
    position: 'absolute',
    left: -10000, // Hide offscreen
    top: 0,
  },
  storyView: {
    width: 1080,
    height: 1920,
  },
  storyGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyPattern: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  storyBackgroundImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  storyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 80,
    paddingVertical: 120,
  },
  storyCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
    marginBottom: 80,
    gap: 10,
  },
  storyCategoryText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  storyQuoteContent: {
    alignItems: 'center',
    marginBottom: 80,
  },
  storyQuoteIcon: {
    marginBottom: 30,
  },
  storyQuoteIconEnd: {
    marginTop: 30,
  },
  storyQuoteText: {
    fontSize: 36,
    lineHeight: 56,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
    fontStyle: 'italic',
    ...(Platform.OS !== 'web' && { fontFamily: 'Amiri-Regular' }),
  },
  storySourceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 100,
  },
  storySourceDivider: {
    width: 60,
    height: 3,
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  storySourceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  storyBranding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  storyBrandingText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 1,
  },
  // Full Screen Modal Styles
  fullScreenModal: {
    flex: 1,
  },
  fullScreenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  fullScreenTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  fullScreenPreviewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  fullScreenPreview: {
    width: 200,
    height: 355, // 9:16 ratio
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#000',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.4)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 16,
          elevation: 12,
        }),
  },
  fullScreenPreviewGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenPreviewPattern: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  fullScreenPreviewBackgroundImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
  },
  fullScreenPreviewContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  fullScreenCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 20,
    gap: 6,
  },
  fullScreenCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fullScreenQuoteText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
    marginVertical: 16,
  },
  fullScreenSourceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  fullScreenSourceDivider: {
    width: 24,
    height: 2,
    backgroundColor: '#FFD700',
  },
  fullScreenSourceText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.3,
  },
  fullScreenBranding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 20,
  },
  fullScreenBrandingText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  fullScreenOptionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 8,
  },
  fullScreenOptions: {
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  fullScreenOption: {
    width: 70,
    height: 70,
    borderRadius: 16,
    overflow: 'hidden',
  },
  fullScreenOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  fullScreenOptionGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenOptionImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.8,
  },
  fullScreenOptionCheck: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 2,
  },
  fullScreenFooter: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  fullScreenShareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 12,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }),
  },
  fullScreenShareButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
});

export default QuoteScreen;
