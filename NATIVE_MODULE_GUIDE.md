# Native Module Setup Guide

## Android Notification Configuration

### 1. Permissions (AndroidManifest.xml)

- `POST_NOTIFICATIONS` - Android 13+ notification permission
- `SCHEDULE_EXACT_ALARM` - Precise timing for prayer notifications
- `USE_EXACT_ALARM` - Backup permission for exact alarms
- `RECEIVE_BOOT_COMPLETED` - Reschedule notifications after reboot

### 2. BootReceiver

The `BootReceiver.java` class automatically reschedules all prayer notifications when the device reboots.

### 3. Notification Channel

High importance channel created via Notifee for sound and vibration support.

## Splash Screen (Android 12+)

### Configuration Files

- `res/values/styles.xml` - Defines `BootTheme` with splash screen configuration
- `res/values/colors.xml` - Splash screen background color

### Native Splash (Without react-native-bootsplash)

If you need a pure native splash screen:

1. Create `res/drawable/splash_background.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/bootsplash_background"/>
    <item>
        <bitmap
            android:gravity="center"
            android:src="@mipmap/bootsplash_logo"/>
    </item>
</layer-list>
```

2. Update `MainActivity` theme in `AndroidManifest.xml`:

```xml
android:theme="@style/BootTheme"
```

## App Icon (Adaptive Icons)

### Using Android Studio

1. Right-click `res` folder
2. New → Image Asset
3. Choose "Launcher Icons (Adaptive and Legacy)"
4. Configure foreground and background layers
5. Generate all densities (mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi)

### Manual Setup

Place files in these folders:

- `res/mipmap-mdpi/` - 48x48 dp
- `res/mipmap-hdpi/` - 72x72 dp
- `res/mipmap-xhdpi/` - 96x96 dp
- `res/mipmap-xxhdpi/` - 144x144 dp
- `res/mipmap-xxxhdpi/` - 192x192 dp

## Performance Optimizations

### Hermes Engine

Enabled in `android/gradle.properties`:

```properties
hermesEnabled=true
```

Benefits:

- 50% faster app startup (TTI)
- 30% smaller APK size
- Lower memory usage

### ProGuard / R8

Enabled in `android/app/build.gradle`:

```gradle
def enableProguardInReleaseBuilds = true
```

Benefits:

- Code shrinking (removes unused code)
- Obfuscation (security)
- 20-30% smaller APK

Custom rules in `proguard-rules.pro` preserve React Native and native module classes.

### WebP Images

Convert PNG/JPG to WebP for:

- 25-35% smaller file size
- Same visual quality
- Faster loading

Using Android Studio:

1. Right-click image → Convert to WebP
2. Choose quality (80-90% recommended)

### Sensor Throttling

Magnetometer updates limited to 30 FPS (33ms) in `useQiblaDirection.js`:

- Prevents battery drain
- Smooth animations
- No UI jank

### List Performance

Use `FlashList` instead of `FlatList`:

- Faster rendering
- Better memory management
- Recycling views

Configure with:

```javascript
estimatedItemSize={100}
drawDistance={500}
```

## Testing Strategy

### Unit Tests

```bash
npm run test:unit
```

Tests business logic:

- Prayer time calculations
- API responses
- Date handling
- Edge cases (high latitude, leap years)

### Component Tests

```bash
npm run test:components
```

Tests UI components:

- Rendering
- User interactions
- Props validation
- State changes

### Coverage Report

```bash
npm run test:coverage
```

Generates HTML report in `coverage/` folder.

Target thresholds:

- Statements: 70%
- Branches: 60%
- Functions: 70%
- Lines: 70%

## Build Commands

### Development

```bash
npm run android
```

### Release (Testing)

```bash
npm run android:release
```

### Production APK

```bash
npm run android:build
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

### Clean Build

```bash
npm run android:clean
npm run android
```

## Troubleshooting

### Gradle Build Fails

```bash
cd android
./gradlew clean
cd ..
npm run android:clean
```

### Metro Bundler Issues

```bash
npm run start:reset
```

### Notification Not Working

1. Check Android version (must be 12+)
2. Open Settings → Apps → Prayer Times → Permissions
3. Enable "Alarms & reminders"
4. Enable "Notifications"

### Compass Not Working

1. Device must have magnetometer sensor
2. Move away from magnetic interference
3. Calibrate: Move device in figure-8 pattern

## Release Checklist

Before production release:

1. [ ] Generate production keystore
2. [ ] Update `android/app/build.gradle` with keystore config
3. [ ] Test ProGuard (debug obfuscated code)
4. [ ] Convert all images to WebP
5. [ ] Run full test suite with coverage
6. [ ] Test on multiple Android versions (10, 12, 13, 14)
7. [ ] Test notification scheduling
8. [ ] Test device reboot notification persistence
9. [ ] Verify app icon on all launchers
10. [ ] Test splash screen on Android 12+

## Resources

- [React Native Docs](https://reactnative.dev/)
- [Notifee Documentation](https://notifee.app/)
- [Android Developer Guides](https://developer.android.com/)
- [Hermes Engine](https://hermesengine.dev/)
- [ProGuard Manual](https://www.guardsquare.com/manual/home)
