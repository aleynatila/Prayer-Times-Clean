import notifee, {
  AndroidImportance,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import { Platform } from 'react-native';
import { NOTIFICATION_CONFIG, PRAYER_ORDER } from '../constants/constants';

/**
 * Request notification permissions
 * @returns {Promise<boolean>} Whether permission was granted
 */
export const requestNotificationPermissions = async () => {
  try {
    const settings = await notifee.requestPermission();

    if (settings.authorizationStatus < 1) {
      console.log('Notification permissions not granted');
      return false;
    }

    // Create notification channel for Android
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: NOTIFICATION_CONFIG.channelId,
        name: NOTIFICATION_CONFIG.channelName,
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibration: true,
      });
    }

    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

/**
 * Schedule notifications for all prayer times
 * @param {Object} prayerTimes - Object with prayer names as keys and times as values
 * @param {Object} settings - User notification settings
 */
export const schedulePrayerNotifications = async (prayerTimes, settings) => {
  try {
    // Cancel all existing notifications first
    await notifee.cancelAllNotifications();

    const reminderMinutes =
      settings.reminderMinutes || NOTIFICATION_CONFIG.defaultReminderMinutes;
    const notificationsEnabled = settings.notificationsEnabled || {};

    for (const prayerName of PRAYER_ORDER) {
      // Skip Sunrise as it's not a prayer time
      if (prayerName === 'Sunrise') continue;

      // Check if notifications are enabled for this prayer
      if (!notificationsEnabled[prayerName]) continue;

      const prayerTime = prayerTimes[prayerName];
      if (!prayerTime) continue;

      // Parse prayer time (format: "HH:MM")
      const [hours, minutes] = prayerTime.split(':').map(Number);
      const notificationDate = new Date();
      notificationDate.setHours(hours);
      notificationDate.setMinutes(minutes - reminderMinutes);
      notificationDate.setSeconds(0);
      notificationDate.setMilliseconds(0);

      // If the time has passed today, schedule for tomorrow
      if (notificationDate < new Date()) {
        notificationDate.setDate(notificationDate.getDate() + 1);
      }

      // Create trigger
      const trigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: notificationDate.getTime(),
        repeatFrequency: RepeatFrequency.DAILY,
      };

      // Schedule the notification
      await notifee.createTriggerNotification(
        {
          title: `${prayerName} vakti yaklaşıyor`,
          body: `${reminderMinutes} dakika sonra ${prayerName} vakti`,
          android: {
            channelId: NOTIFICATION_CONFIG.channelId,
            importance: AndroidImportance.HIGH,
            sound: 'default',
            vibrationPattern: [300, 500],
            pressAction: {
              id: 'default',
            },
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );

      console.log(
        `Scheduled notification for ${prayerName} at ${notificationDate}`,
      );
    }

    return true;
  } catch (error) {
    console.error('Error scheduling notifications:', error);
    return false;
  }
};

/**
 * Cancel all scheduled notifications
 */
export const cancelAllNotifications = async () => {
  try {
    await notifee.cancelAllNotifications();
    console.log('All notifications cancelled');
  } catch (error) {
    console.error('Error cancelling notifications:', error);
  }
};

/**
 * Get all scheduled notifications
 * @returns {Promise<Array>} Array of scheduled notifications
 */
export const getScheduledNotifications = async () => {
  try {
    const notifications = await notifee.getTriggerNotifications();
    return notifications;
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
};

/**
 * Send immediate test notification
 */
export const sendTestNotification = async () => {
  try {
    await notifee.displayNotification({
      title: 'Test Bildirimi',
      body: 'Bildirimler düzgün çalışıyor!',
      android: {
        channelId: NOTIFICATION_CONFIG.channelId,
        importance: AndroidImportance.HIGH,
        sound: 'default',
      },
      ios: {
        sound: 'default',
      },
    });
  } catch (error) {
    console.error('Error sending test notification:', error);
  }
};
