import notifee, {
  AndroidImportance,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NOTIFICATION_CONFIG } from '../constants/constants';
import { getQuoteOfDay } from './quotes';

const QUOTE_NOTIFICATION_ID = 'daily-quote';
const QUOTE_NOTIFICATION_TIME_KEY = 'quote_notification_time';

/**
 * Schedule daily quote notification
 * @param {number} hour - Hour (0-23)
 * @param {number} minute - Minute (0-59)
 */
export const scheduleDailyQuoteNotification = async (hour = 9, minute = 0) => {
  try {
    // Cancel existing quote notifications
    await cancelQuoteNotifications();

    // Get tomorrow's quote
    const quote = await getQuoteOfDay('tr');

    // Create notification date for today at specified time
    const notificationDate = new Date();
    notificationDate.setHours(hour, minute, 0, 0);

    // If time has passed, schedule for tomorrow
    if (notificationDate < new Date()) {
      notificationDate.setDate(notificationDate.getDate() + 1);
    }

    // Create trigger
    const trigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: notificationDate.getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    };

    await notifee.createTriggerNotification(
      {
        id: QUOTE_NOTIFICATION_ID,
        title: '🌟 Günün Sözü',
        body:
          quote.text.substring(0, 100) + (quote.text.length > 100 ? '...' : ''),
        android: {
          channelId: NOTIFICATION_CONFIG.channelId,
          importance: AndroidImportance.DEFAULT,
          sound: 'default',
        },
        ios: {
          sound: 'default',
        },
        data: { type: 'daily-quote', quote: JSON.stringify(quote) },
      },
      trigger,
    );

    // Save notification time preference
    await AsyncStorage.setItem(
      QUOTE_NOTIFICATION_TIME_KEY,
      JSON.stringify({ hour, minute }),
    );

    console.log(
      `Scheduled daily quote notification for ${hour}:${minute
        .toString()
        .padStart(2, '0')}`,
    );
    return true;
  } catch (error) {
    console.error('Error scheduling quote notification:', error);
    return false;
  }
};

/**
 * Cancel all quote notifications
 */
export const cancelQuoteNotifications = async () => {
  try {
    await notifee.cancelNotification(QUOTE_NOTIFICATION_ID);
    console.log('Cancelled all quote notifications');
  } catch (error) {
    console.error('Error cancelling quote notifications:', error);
  }
};

/**
 * Get saved quote notification time
 */
export const getQuoteNotificationTime = async () => {
  try {
    const saved = await AsyncStorage.getItem(QUOTE_NOTIFICATION_TIME_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return { hour: 9, minute: 0 }; // Default to 9:00 AM
  } catch (error) {
    console.error('Error getting quote notification time:', error);
    return { hour: 9, minute: 0 };
  }
};

/**
 * Check if quote notifications are enabled
 */
export const areQuoteNotificationsEnabled = async () => {
  try {
    const notifications = await notifee.getTriggerNotifications();
    return notifications.some(n => n.notification.id === QUOTE_NOTIFICATION_ID);
  } catch (error) {
    console.error('Error checking quote notifications:', error);
    return false;
  }
};

/**
 * Send a test quote notification immediately
 */
export const sendTestQuoteNotification = async () => {
  try {
    const quote = await getQuoteOfDay('tr');

    await notifee.displayNotification({
      title: '🌟 Test - Günün Sözü',
      body:
        quote.text.substring(0, 100) + (quote.text.length > 100 ? '...' : ''),
      android: {
        channelId: NOTIFICATION_CONFIG.channelId,
        importance: AndroidImportance.DEFAULT,
        sound: 'default',
      },
      ios: {
        sound: 'default',
      },
      data: { type: 'test-quote', quote: JSON.stringify(quote) },
    });

    console.log('Sent test quote notification');
    return true;
  } catch (error) {
    console.error('Error sending test quote notification:', error);
    return false;
  }
};
