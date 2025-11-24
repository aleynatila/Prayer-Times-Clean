import notifee from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  areQuoteNotificationsEnabled,
  cancelQuoteNotifications,
  getQuoteNotificationTime,
  scheduleDailyQuoteNotification,
  sendTestQuoteNotification,
} from '../../src/services/quoteNotifications';
import { getQuoteOfDay } from '../../src/services/quotes';

jest.mock('@notifee/react-native', () => ({
  cancelNotification: jest.fn(),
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
jest.mock('@react-native-async-storage/async-storage');
jest.mock('../../src/services/quotes');

describe('Quote Notifications Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  describe('scheduleDailyQuoteNotification', () => {
    const mockQuote = {
      id: 1,
      category: 'prayer',
      text: 'Test quote text',
      source: 'Test source',
    };

    beforeEach(() => {
      getQuoteOfDay.mockResolvedValue(mockQuote);
      notifee.cancelNotification.mockResolvedValue();
      notifee.createTriggerNotification.mockResolvedValue();
      AsyncStorage.setItem.mockResolvedValue();
    });

    it('should schedule daily quote notification at specified time', async () => {
      const result = await scheduleDailyQuoteNotification(9, 0);

      expect(notifee.createTriggerNotification).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should cancel existing quote notifications before scheduling', async () => {
      await scheduleDailyQuoteNotification(9, 0);

      expect(notifee.cancelNotification).toHaveBeenCalledWith('daily-quote');
    });

    it('should save notification time to storage', async () => {
      await scheduleDailyQuoteNotification(10, 30);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'quote_notification_time',
        JSON.stringify({ hour: 10, minute: 30 }),
      );
    });

    it('should create daily repeating notification', async () => {
      await scheduleDailyQuoteNotification(9, 0);

      const call = notifee.createTriggerNotification.mock.calls[0];
      const trigger = call[1];

      expect(trigger.type).toBe(0);
      expect(trigger.repeatFrequency).toBe(1);
    });

    it('should include quote text in notification body', async () => {
      await scheduleDailyQuoteNotification(9, 0);

      const call = notifee.createTriggerNotification.mock.calls[0];
      const notification = call[0];

      expect(notification.body).toContain('Test quote text');
    });

    it('should truncate long quotes in notification body', async () => {
      const longQuote = {
        ...mockQuote,
        text: 'A'.repeat(150),
      };
      getQuoteOfDay.mockResolvedValue(longQuote);

      await scheduleDailyQuoteNotification(9, 0);

      const call = notifee.createTriggerNotification.mock.calls[0];
      const notification = call[0];

      expect(notification.body.length).toBeLessThanOrEqual(103);
      expect(notification.body).toContain('...');
    });

    it('should use default importance for Android', async () => {
      await scheduleDailyQuoteNotification(9, 0);

      const call = notifee.createTriggerNotification.mock.calls[0];
      const notification = call[0];

      expect(notification.android.importance).toBe(3);
    });

    it('should handle scheduling errors', async () => {
      const error = new Error('Scheduling error');
      notifee.createTriggerNotification.mockRejectedValue(error);

      const result = await scheduleDailyQuoteNotification(9, 0);

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Error scheduling quote notification:',
        error,
      );
    });
  });

  describe('cancelQuoteNotifications', () => {
    it('should cancel quote notifications', async () => {
      notifee.cancelNotification.mockResolvedValue();

      await cancelQuoteNotifications();

      expect(notifee.cancelNotification).toHaveBeenCalledWith('daily-quote');
      expect(console.log).toHaveBeenCalledWith(
        'Cancelled all quote notifications',
      );
    });

    it('should handle cancellation errors', async () => {
      const error = new Error('Cancellation error');
      notifee.cancelNotification.mockRejectedValue(error);

      await cancelQuoteNotifications();

      expect(console.error).toHaveBeenCalledWith(
        'Error cancelling quote notifications:',
        error,
      );
    });
  });

  describe('getQuoteNotificationTime', () => {
    it('should return saved notification time', async () => {
      const savedTime = { hour: 10, minute: 30 };
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(savedTime));

      const result = await getQuoteNotificationTime();

      expect(result).toEqual(savedTime);
    });

    it('should return default time if none saved', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const result = await getQuoteNotificationTime();

      expect(result).toEqual({ hour: 9, minute: 0 });
    });

    it('should handle storage errors', async () => {
      AsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));

      const result = await getQuoteNotificationTime();

      expect(result).toEqual({ hour: 9, minute: 0 });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('areQuoteNotificationsEnabled', () => {
    it('should return true when quote notification exists', async () => {
      notifee.getTriggerNotifications.mockResolvedValue([
        { notification: { id: 'daily-quote' } },
        { notification: { id: 'other' } },
      ]);

      const result = await areQuoteNotificationsEnabled();

      expect(result).toBe(true);
    });

    it('should return false when no quote notification exists', async () => {
      notifee.getTriggerNotifications.mockResolvedValue([
        { notification: { id: 'other' } },
      ]);

      const result = await areQuoteNotificationsEnabled();

      expect(result).toBe(false);
    });

    it('should handle errors checking notifications', async () => {
      notifee.getTriggerNotifications.mockRejectedValue(
        new Error('Check error'),
      );

      const result = await areQuoteNotificationsEnabled();

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('sendTestQuoteNotification', () => {
    const mockQuote = {
      id: 1,
      category: 'prayer',
      text: 'Test quote',
      source: 'Test source',
    };

    beforeEach(() => {
      getQuoteOfDay.mockResolvedValue(mockQuote);
      notifee.displayNotification.mockResolvedValue();
    });

    it('should send immediate test notification', async () => {
      const result = await sendTestQuoteNotification();

      expect(notifee.displayNotification).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should include quote text in test notification', async () => {
      await sendTestQuoteNotification();

      const call = notifee.displayNotification.mock.calls[0];
      const notification = call[0];

      expect(notification.body).toContain('Test quote');
    });

    it('should include test indicator in title', async () => {
      await sendTestQuoteNotification();

      const call = notifee.displayNotification.mock.calls[0];
      const notification = call[0];

      expect(notification.title).toContain('Test');
    });

    it('should handle test notification errors', async () => {
      const error = new Error('Display error');
      notifee.displayNotification.mockRejectedValue(error);

      const result = await sendTestQuoteNotification();

      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        'Error sending test quote notification:',
        error,
      );
    });
  });
});
