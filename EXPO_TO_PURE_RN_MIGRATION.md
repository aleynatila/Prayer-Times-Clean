# 📘 Expo → Pure React Native Migration Guide

**Proje:** PrayerTimes (Namaz Vakitleri Uygulaması)  
**Tarih:** 2025-11-14  
**Hedef:** C:\Projects\PrayerTimesClean

---

## ✅ Tamamlanan İşlemler

### 1. Pure RN Projesi Oluşturma

```bash
npx react-native@latest init PrayerTimesClean
```

### 2. Paket Kurulumları

#### ✅ Kurulu Paketler

- `@react-native-async-storage/async-storage` ✅
- `@react-navigation/native` v7.1.19 ✅
- `@react-navigation/bottom-tabs` v7.8.4 ✅
- `@react-navigation/stack` v7.6.3 ✅
- `axios` v1.13.2 ✅
- `i18next` v25.6.2 ✅
- `react-i18next` v16.3.3 ✅
- `react-native-gesture-handler` v2.29.1 ✅
- `react-native-linear-gradient` v2.8.3 ✅ (expo-linear-gradient yerine)
- `react-native-paper` v5.14.5 ✅
- `react-native-safe-area-context` v5.6.2 ✅
- `react-native-screens` v4.18.0 ✅
- `react-native-svg` v15.15.0 ✅
- `react-native-view-shot` v4.0.3 ✅
- `react-native-vector-icons` v10.3.0 ✅ (@expo/vector-icons yerine)
- `react-native-sensors` v7.3.6 ✅ (expo-sensors yerine)
- `react-native-share` v12.2.1 ✅ (expo-sharing yerine)
- `react-native-fs` v2.20.0 ✅ (expo-file-system yerine)
- `@react-native-community/geolocation` v3.4.0 ✅ (expo-location yerine)
- `react-native-device-info` v15.0.1 ✅ (expo-constants & expo-device yerine)
- `suncalc` v1.9.0 ✅
- `@react-native-community/blur` ✅ (expo-blur yerine)
- `react-native-localize` ✅ (expo-localization yerine)
- `@notifee/react-native` ✅ (expo-notifications yerine)
- `react-native-bootsplash` ✅ (expo-splash-screen yerine)

### 3. Klasör Kopyalama

Aşağıdaki klasörler `prayerTimes` → `PrayerTimesClean` olarak kopyalandı:

- ✅ `src/`
- ✅ `components/`
- ✅ `hooks/`
- ✅ `screens/`
- ✅ `services/`
- ✅ `utils/`
- ✅ `contexts/`
- ✅ `locales/`
- ✅ `data/`
- ✅ `config/`
- ✅ `assets/`

### 4. Import Güncellemeleri

#### ✅ Tamamlanan Dönüşümler

| Dosya                            | Eski Import                         | Yeni Import                           | Durum |
| -------------------------------- | ----------------------------------- | ------------------------------------- | ----- |
| `utils/languageDetector.js`      | `expo-localization`                 | `react-native-localize`               | ✅    |
| `src/components/SolarSkyView.js` | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `components/BlurViewHeader.js`   | `expo-blur`                         | `@react-native-community/blur`        | ✅    |
| `components/OrbitTabBar.js`      | `expo-blur`                         | `@react-native-community/blur`        | ✅    |
| `components/PrayerCard.js`       | `expo-blur`                         | `@react-native-community/blur`        | ✅    |
| `components/QiblaCompass.js`     | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `screens/HomeScreen.js`          | `expo-blur`, `expo-linear-gradient` | Pure RN alternatifleri                | ✅    |
| `screens/OnboardingScreen.js`    | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `screens/QiblaScreen.js`         | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `screens/QuoteScreen.js`         | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `screens/SettingsScreen.js`      | `expo-linear-gradient`              | `react-native-linear-gradient`        | ✅    |
| `hooks/usePrayerTimes.js`        | `expo-location`                     | `@react-native-community/geolocation` | ✅    |
| `hooks/useQiblaDirection.js`     | `expo-sensors`, `expo-location`     | `react-native-sensors`, geolocation   | ✅    |

---

## 🔧 Manuel Güncellenmesi Gereken Dosyalar

### 1. `services/notifications.js` - Notifee'ye Geçiş

**Eski kod (Expo Notifications):**

```javascript
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

export const requestNotificationPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  // ...
};

export const schedulePrayerNotifications = async prayerTimes => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🕌 Öğle Vakti',
      body: 'Namaz vakti girdi',
    },
    trigger: { hour: 13, minute: 15 },
  });
};
```

**Yeni kod (Notifee):**

```javascript
import notifee, { AndroidImportance, TriggerType } from '@notifee/react-native';
import { PermissionsAndroid, Platform } from 'react-native';

export const requestNotificationPermissions = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  // iOS için notifee settings
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= 1;
};

// Android channel oluştur
export const createNotificationChannel = async () => {
  await notifee.createChannel({
    id: 'prayer-times',
    name: 'Namaz Vakitleri',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });
};

export const schedulePrayerNotifications = async prayerTimes => {
  // Trigger time oluştur
  const now = new Date();
  const trigger = new Date(now);
  trigger.setHours(13, 15, 0, 0); // Öğle 13:15

  await notifee.createTriggerNotification(
    {
      title: '🕌 Öğle Vakti',
      body: 'Namaz vakti girdi',
      android: {
        channelId: 'prayer-times',
        smallIcon: 'ic_launcher',
        importance: AndroidImportance.HIGH,
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: trigger.getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
};

// Tüm bildirimleri iptal et
export const cancelAllNotifications = async () => {
  await notifee.cancelAllNotifications();
};
```

**Değişiklikler:**

- `Notifications.scheduleNotificationAsync` → `notifee.createTriggerNotification`
- `Notifications.cancelAllScheduledNotificationsAsync` → `notifee.cancelAllNotifications`
- Android için `createChannel` gerekli
- Trigger sistemi farklı (timestamp based)

---

### 2. `services/quoteNotifications.js` - Günlük Söz Bildirimleri

**Güncellenecek:**

```javascript
import notifee, { TriggerType, RepeatFrequency } from '@notifee/react-native';

export const scheduleQuoteNotification = async quote => {
  const now = new Date();
  const trigger = new Date(now);
  trigger.setHours(8, 0, 0, 0); // Her gün saat 08:00

  await notifee.createTriggerNotification(
    {
      title: '🌙 Günün Sözü',
      body: quote.text,
      android: {
        channelId: 'daily-quotes',
        smallIcon: 'ic_launcher',
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: trigger.getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
};
```

---

### 3. `screens/QuoteScreen.js` - File System

**Eski kod:**

```javascript
import { deleteAsync } from 'expo-file-system/legacy';

await deleteAsync(uri, { idempotent: true });
```

**Yeni kod:**

```javascript
import RNFS from 'react-native-fs';

await RNFS.unlink(uri);
```

**Paylaşma (expo-sharing → react-native-share):**

```javascript
import Share from 'react-native-share';

await Share.open({
  url: `file://${filePath}`,
  type: 'image/png',
});
```

---

### 4. `screens/OnboardingScreen.js` - Notification İzinleri

**Güncelle:**

```javascript
import { requestNotificationPermissions } from '../services/notifications';

const handleEnableNotifications = async () => {
  const granted = await requestNotificationPermissions();
  if (granted) {
    // İzin verildi
  }
};
```

---

## 📱 Android Konfigürasyonu

### 1. `android/app/src/main/AndroidManifest.xml`

**Eklenecek izinler:**

```xml
<manifest>
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.VIBRATE" />
  <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
  <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

  <application>
    <!-- Uygulamanın adı ve ikonu -->
    <meta-data
      android:name="com.google.android.geo.API_KEY"
      android:value="YOUR_API_KEY_HERE" />
  </application>
</manifest>
```

### 2. `android/app/build.gradle`

**Düzenlenecek:**

```gradle
android {
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.prayer.times"
        minSdkVersion 23
        targetSdkVersion 34
        versionCode 1
        versionName "1.0"
    }

    signingConfigs {
        release {
            storeFile file('prayer-times-release-key.keystore')
            storePassword 'YOUR_STORE_PASSWORD'
            keyAlias 'prayer-times-key-alias'
            keyPassword 'YOUR_KEY_PASSWORD'
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 3. Vector Icons Ayarı

**`android/app/build.gradle`** (en alta ekle):

```gradle
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

### 4. Notifee Setup

**Otomatik link (RN 0.60+)**

```bash
cd android
./gradlew clean
```

---

## 🍎 iOS Konfigürasyonu

### 1. `ios/PrayerTimesClean/Info.plist`

**Eklenecek:**

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>Bu uygulama namaz vakitlerini göstermek için konumunuza ihtiyaç duyar.</string>

<key>NSLocationAlwaysUsageDescription</key>
<string>Bu uygulama namaz vakitlerini güncellemek için konumunuza ihtiyaç duyar.</string>

<key>UIBackgroundModes</key>
<array>
  <string>location</string>
  <string>remote-notification</string>
</array>
```

### 2. Pod Install

```bash
cd ios
pod install
```

---

## 🚀 Build Komutları

### Android Development

```bash
npx react-native run-android
```

### Android Release APK

```bash
cd android
./gradlew assembleRelease

# APK çıkış yolu:
# android/app/build/outputs/apk/release/app-release.apk
```

### iOS Development

```bash
npx react-native run-ios
```

### iOS Release

```bash
cd ios
xcodebuild -workspace PrayerTimesClean.xcworkspace \
  -scheme PrayerTimesClean \
  -configuration Release \
  -archivePath ./build/PrayerTimesClean.xcarchive \
  archive
```

---

## 📝 Kalan Görevler

### 🔴 Kritik

- [ ] `services/notifications.js` - Notifee'ye tam geçiş
- [ ] `services/quoteNotifications.js` - Notifee entegrasyonu
- [ ] `screens/OnboardingScreen.js` - İzin sistemi güncelleme
- [ ] `screens/QuoteScreen.js` - RNFS entegrasyonu
- [ ] Android Manifest izin kontrolü
- [ ] Keystore oluşturma ve signing config

### 🟡 Orta Öncelik

- [ ] App icon ekleme (Android & iOS)
- [ ] Splash screen kurulumu (`react-native-bootsplash`)
- [ ] Vector icons linklemesi
- [ ] Proguard rules (minify için)
- [ ] Test build (development)

### 🟢 Düşük Öncelik

- [ ] README.md güncelleme
- [ ] DEPLOYMENT.md pure RN için güncelleme
- [ ] CI/CD pipeline (opsiyonel)
- [ ] Sentry/Crashlytics entegrasyonu

---

## 🐛 Bilinen Sorunlar ve Çözümler

### 1. "Unable to resolve module @expo/..."

**Çözüm:** O dosyadaki expo import'u pure RN alternatifiyle değiştir.

### 2. "Metro bundler error"

**Çözüm:**

```bash
npx react-native start --reset-cache
```

### 3. "Android build failed - duplicate class"

**Çözüm:**

```bash
cd android
./gradlew clean
cd ..
npx react-native run-android
```

### 4. Vector icons görünmüyor

**Çözüm:** `android/app/build.gradle`'a font linki eklenmiş mi kontrol et.

### 5. Magnetometer sensör çalışmıyor

**Çözüm:** Gerçek cihazda test et (emulator'da sensör yok).

---

## 📚 Faydalı Linkler

- [React Native Docs](https://reactnative.dev/)
- [Notifee Docs](https://notifee.app/)
- [React Native Localize](https://github.com/zoontek/react-native-localize)
- [React Native Sensors](https://github.com/react-native-sensors/react-native-sensors)
- [React Native Geolocation](https://github.com/react-native-geolocation/react-native-geolocation)
- [React Native Share](https://github.com/react-native-share/react-native-share)

---

## ✅ Migration Checklist

- [x] Yeni Pure RN projesi oluşturuldu
- [x] Paketler kuruldu
- [x] Kaynak kodlar taşındı
- [x] Linear Gradient import'ları güncellendi
- [x] Blur View import'ları güncellendi
- [x] Localization güncellendi
- [x] Location servisi güncellendi (Geolocation)
- [x] Magnetometer servisi güncellendi (react-native-sensors)
- [ ] Notification servisi güncellenmeli (Notifee)
- [ ] File system işlemleri güncellenmeli (RNFS)
- [ ] Android Manifest düzenlenmeli
- [ ] Build.gradle yapılandırılmalı
- [ ] iOS Info.plist düzenlenmeli
- [ ] Keystore oluşturulmalı
- [ ] Test build alınmalı
- [ ] Release APK üretilmeli

---

**Son Güncelleme:** 2025-11-14  
**Durum:** 🟡 %70 Tamamlandı
