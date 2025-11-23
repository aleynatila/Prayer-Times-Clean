# 🚀 Quick Migration Reference - Expo to Pure RN

## Import Dönüşüm Tablosu

| Expo Paketi            | Pure RN Alternatifi                   | Import Örneği                                                   |
| ---------------------- | ------------------------------------- | --------------------------------------------------------------- |
| `expo-linear-gradient` | `react-native-linear-gradient`        | `import LinearGradient from 'react-native-linear-gradient'`     |
| `expo-blur`            | `@react-native-community/blur`        | `import { BlurView } from '@react-native-community/blur'`       |
| `expo-location`        | `@react-native-community/geolocation` | `import Geolocation from '@react-native-community/geolocation'` |
| `expo-sensors`         | `react-native-sensors`                | `import { magnetometer } from 'react-native-sensors'`           |
| `expo-notifications`   | `@notifee/react-native`               | `import notifee from '@notifee/react-native'`                   |
| `expo-localization`    | `react-native-localize`               | `import { getLocales } from 'react-native-localize'`            |
| `expo-constants`       | `react-native-device-info`            | `import DeviceInfo from 'react-native-device-info'`             |
| `expo-file-system`     | `react-native-fs`                     | `import RNFS from 'react-native-fs'`                            |
| `expo-sharing`         | `react-native-share`                  | `import Share from 'react-native-share'`                        |
| `@expo/vector-icons`   | `react-native-vector-icons`           | `import Icon from 'react-native-vector-icons/MaterialIcons'`    |
| `expo-splash-screen`   | `react-native-bootsplash`             | `import BootSplash from 'react-native-bootsplash'`              |

---

## Hızlı Kod Dönüşümleri

### 1. LinearGradient

```diff
- import { LinearGradient } from 'expo-linear-gradient';
+ import LinearGradient from 'react-native-linear-gradient';

// Kullanım aynı kalır
<LinearGradient colors={['#4c669f', '#3b5998']} />
```

### 2. BlurView

```diff
- import { BlurView } from 'expo-blur';
+ import { BlurView } from '@react-native-community/blur';

<BlurView
-  intensity={50}
-  tint="light"
+  blurType="light"
+  blurAmount={10}
/>
```

### 3. Location / Geolocation

```diff
- import * as Location from 'expo-location';
+ import Geolocation from '@react-native-community/geolocation';
+ import { PermissionsAndroid, Platform } from 'react-native';

// İzin isteme
- const { status } = await Location.requestForegroundPermissionsAsync();
+ if (Platform.OS === 'android') {
+   const granted = await PermissionsAndroid.request(
+     PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
+   );
+ }

// Konum alma
- const loc = await Location.getCurrentPositionAsync({
-   accuracy: Location.Accuracy.Balanced,
- });
+ Geolocation.getCurrentPosition(
+   (position) => { /* success */ },
+   (error) => { /* error */ },
+   { enableHighAccuracy: true, timeout: 15000 }
+ );
```

### 4. Magnetometer

```diff
- import { Magnetometer } from 'expo-sensors';
+ import { magnetometer } from 'react-native-sensors';

// Subscribe
- Magnetometer.setUpdateInterval(100);
- subscription = Magnetometer.addListener((data) => {
-   const { x, y } = data;
- });
+ subscription = magnetometer.subscribe(({ x, y, z }) => {
+   // handle data
+ });

// Unsubscribe
- subscription.remove();
+ subscription.unsubscribe();
```

### 5. Notifications (Expo → Notifee)

```diff
- import * as Notifications from 'expo-notifications';
+ import notifee, { TriggerType, AndroidImportance } from '@notifee/react-native';

// Channel oluştur (Android)
+ await notifee.createChannel({
+   id: 'prayer-times',
+   name: 'Namaz Vakitleri',
+   importance: AndroidImportance.HIGH,
+ });

// Bildirim planla
- await Notifications.scheduleNotificationAsync({
-   content: { title: 'Title', body: 'Body' },
-   trigger: { hour: 13, minute: 15 },
- });
+ await notifee.createTriggerNotification(
+   {
+     title: 'Title',
+     body: 'Body',
+     android: { channelId: 'prayer-times' },
+   },
+   {
+     type: TriggerType.TIMESTAMP,
+     timestamp: new Date().getTime(),
+   }
+ );
```

### 6. File System

```diff
- import * as FileSystem from 'expo-file-system';
+ import RNFS from 'react-native-fs';

// Dosya silme
- await FileSystem.deleteAsync(uri);
+ await RNFS.unlink(uri);

// Dosya okuma
- const content = await FileSystem.readAsStringAsync(uri);
+ const content = await RNFS.readFile(uri, 'utf8');

// Dosya yazma
- await FileSystem.writeAsStringAsync(uri, data);
+ await RNFS.writeFile(uri, data, 'utf8');
```

### 7. Sharing

```diff
- import * as Sharing from 'expo-sharing';
+ import Share from 'react-native-share';

// Paylaş
- await Sharing.shareAsync(uri);
+ await Share.open({ url: `file://${uri}` });
```

### 8. Localization

```diff
- import * as Localization from 'expo-localization';
+ import { getLocales } from 'react-native-localize';

// Dil kodu alma
- const locale = Localization.locale; // 'en-US'
+ const locales = getLocales();
+ const locale = locales[0]?.languageTag; // 'en-US'
```

---

## Android Build Komutları

```bash
# Development build
npx react-native run-android

# Release build
cd android
./gradlew assembleRelease

# APK yolu
android/app/build/outputs/apk/release/app-release.apk

# Clean build
./gradlew clean
cd ..
npx react-native run-android
```

---

## iOS Build Komutları

```bash
# Development build
npx react-native run-ios

# Pod install
cd ios
pod install
cd ..

# Clean
cd ios
xcodebuild clean
cd ..
```

---

## Sık Karşılaşılan Hatalar

### 1. Metro Bundler Cache

```bash
npx react-native start --reset-cache
```

### 2. Android Build Failed

```bash
cd android
./gradlew clean
cd ..
```

### 3. Pods Hatalı (iOS)

```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

### 4. Vector Icons Görünmüyor

**android/app/build.gradle** dosyasına ekle:

```gradle
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

### 5. Permission Denied (Android)

**AndroidManifest.xml**'e gerekli izinleri ekle:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

---

## Paket Versiyonları (PrayerTimesClean)

```json
{
  "react": "19.1.1",
  "react-native": "0.82.1",
  "react-native-linear-gradient": "^2.8.3",
  "@react-native-community/blur": "^4.4.1",
  "@react-native-community/geolocation": "^3.4.0",
  "react-native-sensors": "^7.3.6",
  "@notifee/react-native": "^9.0.1",
  "react-native-localize": "^3.2.1",
  "react-native-fs": "^2.20.0",
  "react-native-share": "^12.2.1",
  "react-native-vector-icons": "^10.3.0",
  "react-native-device-info": "^15.0.1"
}
```

---

**Not:** Bu dosya hızlı referans içindir. Detaylı bilgi için `EXPO_TO_PURE_RN_MIGRATION.md` dosyasına bakın.
