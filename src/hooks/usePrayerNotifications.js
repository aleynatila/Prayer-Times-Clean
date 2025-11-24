import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  TriggerType,
} from '@notifee/react-native';
import { useCallback, useEffect } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { PRAYER_ORDER } from '../constants/constants';

/**
 * Custom hook for managing prayer time notifications
 * Handles Android 13+ permissions, channel creation, and scheduling
 */
export const usePrayerNotifications = (prayerTimes, enabled = true) => {
  /**
   * Request notification permission for Android 13+
   */
  const requestNotificationPermission = useCallback(async () => {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
            {
              title: 'Bildirim İzni',
              message: 'Namaz vakitleri için bildirim göndermek istiyoruz.',
              buttonNeutral: 'Sonra Sor',
              buttonNegative: 'İptal',
              buttonPositive: 'Tamam',
            },
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
          console.error('Error requesting notification permission:', err);
          return false;
        }
      }
      return true; // Auto-granted for Android < 13
    }

    // iOS
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
  }, []);

  /**
   * Request exact alarm permission for Android 12+
   */
  const requestExactAlarmPermission = useCallback(async () => {
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      try {
        const settings = await notifee.getNotificationSettings();
        if (!settings.android.alarm) {
          // Open system settings to enable exact alarms
          await notifee.openAlarmPermissionSettings();
        }
        return settings.android.alarm === 1;
      } catch (err) {
        console.error('Error requesting exact alarm permission:', err);
        return false;
      }
    }
    return true;
  }, []);

  /**
   * Create notification channel for Android with high importance
   */
  const createNotificationChannel = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        await notifee.createChannel({
          id: 'prayer-times',
          name: 'Namaz Vakitleri',
          description: 'Namaz vakitlerini hatırlatan bildirimler',
          importance: AndroidImportance.HIGH,
          sound: 'default',
          vibration: true,
          vibrationPattern: [300, 500],
          lights: true,
          lightColor: '#00D9FF',
        });
      } catch (err) {
        console.error('Error creating notification channel:', err);
      }
    }
  }, []);

  /**
   * Convert time string (HH:MM) to Date object for today
   */
  const timeStringToDate = useCallback(timeString => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  }, []);

  /**
   * Get prayer name in Turkish
   */
  const getPrayerNameTurkish = useCallback(prayerName => {
    const names = {
      Fajr: 'İmsak',
      Dhuhr: 'Öğle',
      Asr: 'İkindi',
      Maghrib: 'Akşam',
      Isha: 'Yatsı',
    };
    return names[prayerName] || prayerName;
  }, []);

  /**
   * Schedule notifications for all prayer times
   */
  const scheduleNotifications = useCallback(async () => {
    if (!prayerTimes || !enabled) return;

    try {
      // Check permissions first
      const hasNotificationPermission = await requestNotificationPermission();
      if (!hasNotificationPermission) {
        console.log('Notification permission not granted');
        return;
      }

      const hasExactAlarmPermission = await requestExactAlarmPermission();
      if (!hasExactAlarmPermission) {
        console.log('Exact alarm permission not granted');
        return;
      }

      // Create notification channel
      await createNotificationChannel();

      // Cancel existing notifications
      await notifee.cancelAllNotifications();
      const triggers = await notifee.getTriggerNotifications();
      for (const trigger of triggers) {
        await notifee.cancelNotification(trigger.notification.id);
      }

      const now = new Date();
      const scheduledCount = [];

      // Schedule notifications for each prayer time
      for (const prayerName of PRAYER_ORDER) {
        // Skip Sunrise as it's not a prayer time
        if (prayerName === 'Sunrise') continue;

        const timeString = prayerTimes[prayerName];
        if (!timeString || timeString === '--:--') continue;

        const prayerDate = timeStringToDate(timeString);

        // If prayer time has passed today, schedule for tomorrow
        if (prayerDate <= now) {
          prayerDate.setDate(prayerDate.getDate() + 1);
        }

        const turkishName = getPrayerNameTurkish(prayerName);

        // Schedule the notification
        await notifee.createTriggerNotification(
          {
            id: `prayer-${prayerName.toLowerCase()}`,
            title: `${turkishName} Vakti`,
            body: `${turkishName} namazı vakti girdi. (${timeString})`,
            android: {
              channelId: 'prayer-times',
              importance: AndroidImportance.HIGH,
              sound: 'default',
              pressAction: {
                id: 'default',
                launchActivity: 'default',
              },
              largeIcon: require('../assets/img/mosque.png'),
              color: '#00D9FF',
              smallIcon: 'ic_notification',
              showTimestamp: true,
              timestamp: prayerDate.getTime(),
            },
            ios: {
              sound: 'default',
              categoryId: 'prayer-times',
              foregroundPresentationOptions: {
                alert: true,
                badge: true,
                sound: true,
              },
            },
          },
          {
            type: TriggerType.TIMESTAMP,
            timestamp: prayerDate.getTime(),
            alarmManager: {
              allowWhileIdle: true,
            },
          },
        );

        scheduledCount.push(prayerName);
      }

      console.log(
        `Scheduled ${scheduledCount.length} prayer notifications:`,
        scheduledCount,
      );
      return scheduledCount;
    } catch (err) {
      console.error('Error scheduling notifications:', err);
      throw err;
    }
  }, [
    prayerTimes,
    enabled,
    requestNotificationPermission,
    requestExactAlarmPermission,
    createNotificationChannel,
    timeStringToDate,
    getPrayerNameTurkish,
  ]);

  /**
   * Cancel all scheduled notifications
   */
  const cancelNotifications = useCallback(async () => {
    try {
      await notifee.cancelAllNotifications();
      const triggers = await notifee.getTriggerNotifications();
      for (const trigger of triggers) {
        await notifee.cancelNotification(trigger.notification.id);
      }
      console.log('All notifications canceled');
    } catch (err) {
      console.error('Error canceling notifications:', err);
    }
  }, []);

  /**
   * Get list of scheduled notifications
   */
  const getScheduledNotifications = useCallback(async () => {
    try {
      const triggers = await notifee.getTriggerNotifications();
      return triggers.map(trigger => ({
        id: trigger.notification.id,
        title: trigger.notification.title,
        body: trigger.notification.body,
        timestamp: trigger.trigger.timestamp,
      }));
    } catch (err) {
      console.error('Error getting scheduled notifications:', err);
      return [];
    }
  }, []);

  /**
   * Handle device boot - reschedule notifications
   * This requires a BootReceiver to be implemented natively
   */
  const setupBootReceiver = useCallback(async () => {
    // Note: This requires native Android code (BroadcastReceiver)
    // to listen for BOOT_COMPLETED and trigger rescheduling
    // See: android/app/src/main/java/com/prayertimes/BootReceiver.java
    console.log('Boot receiver should be implemented natively');
  }, []);

  /**
   * Auto-schedule when prayer times change
   */
  useEffect(() => {
    if (prayerTimes && enabled) {
      scheduleNotifications();
    }
  }, [prayerTimes, enabled, scheduleNotifications]);

  /**
   * Check and request permissions on mount
   */
  useEffect(() => {
    const initializePermissions = async () => {
      await requestNotificationPermission();
      await requestExactAlarmPermission();
      await createNotificationChannel();
    };

    initializePermissions();
  }, [
    requestNotificationPermission,
    requestExactAlarmPermission,
    createNotificationChannel,
  ]);

  return {
    scheduleNotifications,
    cancelNotifications,
    getScheduledNotifications,
    requestNotificationPermission,
    requestExactAlarmPermission,
    setupBootReceiver,
  };
};
