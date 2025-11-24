import notifee from '@notifee/react-native';
import { Platform } from 'react-native';
import { NOTIFICATION_CONFIG } from '../../src/constants/constants';
import {
  cancelAllNotifications,
  getScheduledNotifications,
  requestNotificationPermissions,
  schedulePrayerNotifications,
  sendTestNotification,
} from '../../src/services/notifications';

jest.mock('@notifee/react-native', () => ({
  requestPermission: jest.fn(),
  createChannel: jest.fn(),
  cancelAllNotifications: jest.fn(),
  createTriggerNotification: jest.fn(),
  getTriggerNotifications: jest.fn(),
  displayNotification: jest.fn(),
  AndroidImportance: {
    HIGH: 4,
    DEFAULT: 3,
  },
  TriggerType: {
    TIMESTAMP: 0,
  },
  RepeatFrequency: {
    DAILY: 1,
  },
}));

describe('Notification Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  describe('requestNotificationPermissions', () => {
    it('should request and grant notification permissions', async () => {
      notifee.requestPermission.mockResolvedValue({
        authorizationStatus: 1,
      });
      notifee.createChannel.mockResolvedValue();

      const result = await requestNotificationPermissions();

      expect(notifee.requestPermission).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should create Android notification channel when permissions granted', async () => {
      Platform.OS = 'android';
      notifee.requestPermission.mockResolvedValue({
        authorizationStatus: 1,
      });
      notifee.createChannel.mockResolvedValue();

      await requestNotificationPermissions();

      expect(notifee.createChannel).toHaveBeenCalledWith({
        id: NOTIFICATION_CONFIG.channelId,
        name: NOTIFICATION_CONFIG.channelName,
        importance: 4,
        sound: 'default',
        vibration: true,
      });
    });

    it('should return false when permissions denied', async () => {
      notifee.requestPermission.mockResolvedValue({
        authorizationStatus: 0,
      });

      const result = await requestNotificationPermissions();

      expect(result).toBe(false);
      expect(console.log).toHaveBeenCalledWith(
        'Notification permissions not granted',
      );
    });

    it('should handle permission request errors', async () => {
      const error = new Error('Permission error');
      notifee.requestPermission.mockRejectedValue(error);

      const result = await requestNotificationPermissions();

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Error requesting notification permissions:',
        error,
      );
    });
  });

  describe('schedulePrayerNotifications', () => {
    const mockPrayerTimes = {
      Fajr: '05:30',
      Sunrise: '07:00',
      Dhuhr: '12:45',
      Asr: '15:30',
      Maghrib: '18:15',
      Isha: '19:45',
    };

    const mockSettings = {
      reminderMinutes: 10,
      notificationsEnabled: {
        Fajr: true,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      },
    };

    beforeEach(() => {
      notifee.cancelAllNotifications.mockResolvedValue();
      notifee.createTriggerNotification.mockResolvedValue();
    });

    it('should cancel existing notifications before scheduling', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      expect(notifee.cancelAllNotifications).toHaveBeenCalled();
    });

    it('should schedule notifications for enabled prayers', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      expect(notifee.createTriggerNotification).toHaveBeenCalledTimes(5);
    });

    it('should skip Sunrise prayer when scheduling', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      const calls = notifee.createTriggerNotification.mock.calls;
      const sunriseCall = calls.find(call => call[0].title.includes('Sunrise'));

      expect(sunriseCall).toBeUndefined();
    });

    it('should skip disabled prayers', async () => {
      const settingsWithDisabled = {
        reminderMinutes: 10,
        notificationsEnabled: {
          Fajr: true,
          Dhuhr: false,
          Asr: false,
          Maghrib: true,
          Isha: true,
        },
      };

      await schedulePrayerNotifications(mockPrayerTimes, settingsWithDisabled);

      expect(notifee.createTriggerNotification).toHaveBeenCalledTimes(3);
    });

    it('should use default reminder minutes if not provided', async () => {
      const settingsWithoutReminder = {
        notificationsEnabled: {
          Fajr: true,
          Dhuhr: true,
          Asr: true,
          Maghrib: true,
          Isha: true,
        },
      };

      await schedulePrayerNotifications(
        mockPrayerTimes,
        settingsWithoutReminder,
      );

      expect(notifee.createTriggerNotification).toHaveBeenCalled();
    });

    it('should create daily repeating notifications', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      const firstCall = notifee.createTriggerNotification.mock.calls[0];
      const trigger = firstCall[1];

      expect(trigger.type).toBe(0);
      expect(trigger.repeatFrequency).toBe(1);
    });

    it('should include prayer name in notification title', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      const firstCall = notifee.createTriggerNotification.mock.calls[0];
      const notification = firstCall[0];

      expect(notification.title).toContain('Fajr');
    });

    it('should include reminder minutes in notification body', async () => {
      await schedulePrayerNotifications(mockPrayerTimes, mockSettings);

      const firstCall = notifee.createTriggerNotification.mock.calls[0];
      const notification = firstCall[0];

      expect(notification.body).toContain('10');
    });

    it('should handle scheduling errors', async () => {
      const error = new Error('Scheduling error');
      notifee.createTriggerNotification.mockRejectedValue(error);

      const result = await schedulePrayerNotifications(
        mockPrayerTimes,
        mockSettings,
      );

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Error scheduling notifications:',
        error,
      );
    });

    it('should return true on successful scheduling', async () => {
      const result = await schedulePrayerNotifications(
        mockPrayerTimes,
        mockSettings,
      );

      expect(result).toBe(true);
    });
  });

  describe('cancelAllNotifications', () => {
    it('should cancel all notifications', async () => {
      notifee.cancelAllNotifications.mockResolvedValue();

      await cancelAllNotifications();

      expect(notifee.cancelAllNotifications).toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith('All notifications cancelled');
    });

    it('should handle cancellation errors', async () => {
      const error = new Error('Cancellation error');
      notifee.cancelAllNotifications.mockRejectedValue(error);

      await cancelAllNotifications();

      expect(console.error).toHaveBeenCalledWith(
        'Error cancelling notifications:',
        error,
      );
    });
  });

  describe('getScheduledNotifications', () => {
    it('should return scheduled notifications', async () => {
      const mockNotifications = [
        { id: '1', notification: { title: 'Fajr' } },
        { id: '2', notification: { title: 'Dhuhr' } },
      ];
      notifee.getTriggerNotifications.mockResolvedValue(mockNotifications);

      const result = await getScheduledNotifications();

      expect(notifee.getTriggerNotifications).toHaveBeenCalled();
      expect(result).toEqual(mockNotifications);
    });

    it('should return empty array on error', async () => {
      const error = new Error('Get notifications error');
      notifee.getTriggerNotifications.mockRejectedValue(error);

      const result = await getScheduledNotifications();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalledWith(
        'Error getting scheduled notifications:',
        error,
      );
    });
  });

  describe('sendTestNotification', () => {
    it('should send immediate test notification', async () => {
      notifee.displayNotification.mockResolvedValue();

      await sendTestNotification();

      expect(notifee.displayNotification).toHaveBeenCalledWith({
        title: 'Test Bildirimi',
        body: 'Bildirimler düzgün çalışıyor!',
        android: {
          channelId: NOTIFICATION_CONFIG.channelId,
          importance: 4,
          sound: 'default',
        },
        ios: {
          sound: 'default',
        },
      });
    });

    it('should handle test notification errors', async () => {
      const error = new Error('Display notification error');
      notifee.displayNotification.mockRejectedValue(error);

      await sendTestNotification();

      expect(console.error).toHaveBeenCalledWith(
        'Error sending test notification:',
        error,
      );
    });
  });
});
