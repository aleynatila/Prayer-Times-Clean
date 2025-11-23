# GitHub Copilot Quick Reference

Ready-to-use prompts for common development tasks in this project.

## Unit Testing Prompts

### Generate Unit Tests for a Function

```
I have a function named calculatePrayerTimes in services/api.js that takes latitude, longitude, and date parameters. Generate comprehensive Jest unit tests including:
- Happy path with valid coordinates
- Edge cases: high latitude (Norway 69°), southern hemisphere
- Leap year dates (Feb 29, 2024)
- Invalid inputs (null, undefined, wrong types)
- Network error handling
Use describe/it blocks and expect assertions.
```

### Test Async Functions

```
Create Jest unit tests for the async function fetchPrayerTimes in services/api.js. Mock axios.get to return both successful and error responses. Test:
- Successful API response with 200 code
- Network errors
- Invalid API response (non-200 code)
- Timeout scenarios
Use jest.mock for axios and async/await in tests.
```

## Component Testing Prompts

### React Native Component Tests

```
Write React Native Testing Library tests for the QiblaCompass component in components/QiblaCompass.js. The component accepts props: qiblaAngle, heading, isCalibrating, isAligned, theme, isDark. Test:
- Component renders without crashing
- Displays calibration message when isCalibrating=true
- Shows aligned state when isAligned=true
- Updates smoothly when angles change
- Handles edge cases (negative angles, >360°)
Use @testing-library/react-native render and expect matchers.
```

### Test User Interactions

```
Create interaction tests for the SettingsScreen component. Test:
- Toggle switches (notifications, dark mode)
- Language selection dropdown changes
- Button press events
- Navigation to other screens
Use fireEvent from @testing-library/react-native and mock navigation.
```

## Sensor Optimization Prompts

### Optimize Magnetometer Performance

```
I am using react-native-sensors for a Qibla compass. The magnetometer updates are causing performance issues (lag, battery drain) because they trigger at ~100Hz. Refactor the useQiblaDirection hook to:
1. Throttle updates to 30 FPS (every ~33ms)
2. Use a moving average filter (5 samples) for smoothing
3. Only trigger React state updates when change > 1 degree
4. Handle circular angle differences (359° to 1° = 2°, not 358°)
Show the complete optimized code with comments.
```

### Animated Sensor Data

```
The compass needle animation is jittery due to rapid sensor updates. Implement smooth rotation using:
- react-native-reanimated's useAnimatedSensor
- Exponential smoothing (alpha = 0.2)
- Shortest rotation path (avoid 360° spins)
Provide code for both Android and iOS compatibility.
```

## Notification Implementation Prompts

### Create Notification Hook

```
Create a React Native hook named usePrayerNotifications using @notifee/react-native. Requirements:
- Request POST_NOTIFICATIONS permission (Android 13+)
- Request SCHEDULE_EXACT_ALARM permission (Android 12+)
- Create high-importance notification channel
- Schedule notifications based on array of Date objects (prayer times)
- Handle device reboot (reschedule on boot)
- Support canceling all notifications
Return: scheduleNotifications, cancelNotifications, getScheduledNotifications functions.
```

### Handle Boot Receiver

```
Write a native Android BroadcastReceiver class named BootReceiver in Java that:
- Listens for ACTION_BOOT_COMPLETED
- Launches MainActivity with a flag to reschedule notifications
- Includes proper error handling and logging
Also provide the AndroidManifest.xml <receiver> configuration.
```

## Native Module Prompts

### Gradle Kotlin Version Conflict

```
I'm getting "duplicate class kotlin-stdlib" error in Android build with React Native 0.82. I am using several libraries with Kotlin dependencies. Provide:
1. android/build.gradle configuration to force Kotlin version
2. android/app/build.gradle updates
3. Conflict resolution strategy
Show complete gradle files with explanations.
```

### ProGuard Configuration

```
Configure ProGuard for React Native 0.82 with these libraries:
- Notifee
- React Native Reanimated
- React Native Gesture Handler
- React Native SVG
- React Native Sensors
Generate proguard-rules.pro with:
- React Native keep rules
- Hermes compatibility
- Library-specific rules
- Line number preservation for debugging
```

## Performance Optimization Prompts

### Hermes Configuration

```
Verify and optimize Hermes JS engine configuration for React Native 0.82. Check:
- gradle.properties settings
- Build variant configurations
- Bytecode optimization flags
Provide complete configuration and explain benefits (startup time, APK size).
```

### List Performance

```
I have a FlatList showing 50+ prayer time entries. Optimize performance by:
1. Converting to FlashList from @shopify/flash-list
2. Setting optimal estimatedItemSize
3. Configuring drawDistance for viewport
4. Implementing getItemLayout for known heights
5. Memoizing renderItem with React.memo
Show complete optimized component code.
```

## Debugging Prompts

### Debug Test Failures

```
My Jest tests are failing with "Cannot find module '@testing-library/react-native/extend-expect'". Troubleshoot:
1. Check package.json dependencies
2. Verify jest.config.js setupFilesAfterEnv
3. Check React Native Testing Library version compatibility
4. Provide working configuration for RN 0.82
```

### Fix Native Module Linking

```
After installing @notifee/react-native, I get "Native module cannot be null" error. Debug:
1. Check autolinking in react-native.config.js
2. Verify android/app/build.gradle dependencies
3. Clean and rebuild steps
4. iOS pod install (if applicable)
Provide complete resolution steps for React Native 0.82.
```

## Architecture Prompts

### Context API Pattern

```
Create a ThemeContext and AuthContext for the prayer times app. Requirements:
- ThemeContext: dark/light mode, colors, toggle function
- AuthContext: user preferences, language, onboarding status
- Use AsyncStorage for persistence
- Provide hooks: useTheme, useAuth
- Include TypeScript types
Show complete context providers and usage examples.
```

### Navigation Structure

```
Design React Navigation setup for prayer times app with:
- Bottom tabs: Home, Qibla, Quotes, Settings
- Stack navigator for modals (onboarding, location permission)
- Deep linking configuration
- Type-safe navigation with TypeScript
Use @react-navigation/native v7 and @react-navigation/bottom-tabs.
```

## Documentation Prompts

### Generate JSDoc Comments

```
Add comprehensive JSDoc comments to all functions in services/api.js including:
- Function description
- @param with types and descriptions
- @returns with type and description
- @throws for possible errors
- @example usage
Follow JSDoc 3 standards.
```

### README for Feature

```
Create a README.md for the prayer notifications feature explaining:
- How it works (architecture)
- Android permissions required
- Configuration options
- Troubleshooting common issues
- Testing instructions
- API reference
Format in Markdown with code examples.
```

## Copilot Chat Agent Commands

### Quick Analysis

```
/explain What does the calculateQiblaBearing function do?

/doc Generate documentation for usePrayerTimes hook

/fix TypeError in QiblaCompass component when qiblaAngle is undefined

/tests Generate unit tests for parsePrayerTimes function
```

### Complex Tasks

```
/new Create a new custom hook usePrayerTimesOffline that caches prayer times and works offline

@workspace How is location permission handled across the app?

@terminal Why is the Android build failing with ProGuard enabled?
```

## Best Practices for Prompts

### Be Specific

Bad: "Fix my code"
Good: "Fix the TypeError in QiblaCompass.js line 39 where Platform is undefined in test environment"

### Provide Context

Bad: "Add tests"
Good: "Add Jest unit tests for fetchPrayerTimes in services/api.js. Mock axios. Test success, network error, and invalid response."

### Request Complete Solutions

Bad: "How do I optimize sensors?"
Good: "Optimize the magnetometer sensor in useQiblaDirection.js by throttling to 30 FPS, using moving average (5 samples), and only updating state when change > 1 degree. Provide complete code."

### Specify Versions

Bad: "Configure Hermes"
Good: "Configure Hermes engine for React Native 0.82.1 on Android. Show gradle.properties and build.gradle settings."

### Ask for Examples

Bad: "Explain navigation"
Good: "Explain React Navigation v7 setup and provide example code for bottom tabs with Home, Qibla, Settings screens including type-safe navigation."

## Common Scenarios

### "I'm getting a build error"

```
The Android build is failing with error: [paste exact error].
Project setup:
- React Native 0.82.1
- Gradle 8.x
- JDK 17
- Libraries: Notifee, Reanimated, Sensors
Diagnose the issue and provide step-by-step fix.
```

### "Tests won't run"

```
Jest tests fail with [paste error]. Configuration:
- Jest 29.6.3
- React Native Testing Library 12.4+
- React Native 0.82.1
Check jest.config.js, jest.setup.js, and package.json. Provide working configuration.
```

### "Performance is slow"

```
The Qibla compass is laggy on older Android devices. Current implementation:
- Magnetometer updates at ~100Hz
- Direct state updates on each reading
- No throttling
Optimize for 60 FPS performance with smooth animation. Provide complete optimized code.
```

### "Need to implement feature"

```
Implement a feature to schedule daily quote notifications at user-selected time using Notifee. Requirements:
- Time picker UI
- Store preference in AsyncStorage
- Schedule recurring notification
- Cancel/reschedule on time change
- Handle app restart
Provide complete implementation with React Native components and hooks.
```

## Tips for Better Results

1. Include file paths: `services/api.js` not just "the API file"
2. Specify React Native version: Syntax differs between versions
3. Mention related libraries: Helps Copilot understand dependencies
4. Request explanations: Ask "and explain why" to learn
5. Iterate: Start broad, then ask follow-ups to refine
6. Use code blocks: Paste existing code with triple backticks
7. Ask for testing: "Include unit tests" ensures testable code
8. Request types: "Use TypeScript" or "Add JSDoc types"
9. Error messages: Always include the full error text
10. Show attempts: "I tried X but got Y" helps debugging

## Learning More

### Copilot Documentation

- VS Code Copilot Guide: https://code.visualstudio.com/docs/copilot/overview
- Copilot Chat: https://docs.github.com/copilot/using-github-copilot/asking-github-copilot-questions
- Best Practices: https://github.blog/2023-06-20-how-to-write-better-prompts-for-github-copilot/

### Project-Specific Docs

- See TESTING_GUIDE.md for test patterns
- See NATIVE_MODULE_GUIDE.md for Android setup
- See IMPLEMENTATION_SUMMARY.md for architecture overview
