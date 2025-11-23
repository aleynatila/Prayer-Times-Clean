# Testing Strategy Guide

## Test Pyramid Structure

```
       E2E (Detox/Maestro)
         /\
        /  \
       /    \
      /______\
     Integration
    (React Native Testing Library)
   /\
  /  \
 /____\
  Unit
 (Jest)
```

## 1. Unit Testing with Jest

### What to Test

- Pure functions (calculations, formatters)
- Business logic (prayer time calculations)
- API service functions
- Utility functions
- Custom hooks (logic only)

### Example: Prayer Time Calculation

```javascript
describe('calculatePrayerTimes', () => {
  it('should calculate correct times for Istanbul', () => {
    const times = calculatePrayerTimes(
      41.0082,
      28.9784,
      new Date('2024-01-15'),
    );
    expect(times.Fajr).toMatch(/\d{2}:\d{2}/);
    expect(times.Dhuhr).toMatch(/\d{2}:\d{2}/);
  });

  it('should handle high latitude locations', () => {
    const times = calculatePrayerTimes(
      69.6492,
      18.9553,
      new Date('2024-06-21'),
    );
    expect(times).toBeDefined();
    // Extreme latitude may have unusual times or null for some prayers
  });

  it('should handle leap year dates', () => {
    const times = calculatePrayerTimes(
      41.0082,
      28.9784,
      new Date('2024-02-29'),
    );
    expect(times.Fajr).toBeDefined();
  });
});
```

### Running Unit Tests

```bash
npm run test:unit
```

## 2. Component Testing with React Native Testing Library

### What to Test

- Component rendering
- User interactions (button clicks, input changes)
- State updates
- Props validation
- Conditional rendering

### Example: QiblaCompass Component

```javascript
import { render, fireEvent } from '@testing-library/react-native';
import QiblaCompass from '../components/QiblaCompass';

describe('QiblaCompass', () => {
  it('should render without crashing', () => {
    const { getByTestId } = render(
      <QiblaCompass qiblaAngle={45} heading={0} theme={mockTheme} />,
    );
    expect(getByTestId('compass-container')).toBeTruthy();
  });

  it('should show calibrating message initially', () => {
    const { getByText } = render(
      <QiblaCompass
        qiblaAngle={45}
        heading={0}
        isCalibrating={true}
        theme={mockTheme}
      />,
    );
    expect(getByText(/kalibrasyon/i)).toBeTruthy();
  });

  it('should update when angle changes', () => {
    const { rerender } = render(
      <QiblaCompass qiblaAngle={45} heading={0} theme={mockTheme} />,
    );

    rerender(<QiblaCompass qiblaAngle={90} heading={0} theme={mockTheme} />);

    // Component should re-render without errors
    expect(rerender).toBeDefined();
  });
});
```

### Running Component Tests

```bash
npm run test:components
```

## 3. Integration Testing

### What to Test

- Multiple components working together
- Navigation flow
- Context providers
- Data flow through app

### Example: Prayer Times Flow

```javascript
describe('Prayer Times Integration', () => {
  it('should load prayer times and display in home screen', async () => {
    const { getByText, findByText } = render(
      <ThemeProvider>
        <AuthProvider>
          <HomeScreen />
        </AuthProvider>
      </ThemeProvider>,
    );

    // Wait for prayer times to load
    const fajrTime = await findByText(/05:\d{2}/);
    expect(fajrTime).toBeTruthy();
  });

  it('should navigate from home to qibla screen', async () => {
    const { getByText, navigation } = render(<App />);

    const qiblaButton = getByText(/kıble/i);
    fireEvent.press(qiblaButton);

    expect(navigation.navigate).toHaveBeenCalledWith('Qibla');
  });
});
```

## 4. End-to-End Testing with Detox

### Installation

```bash
npm install --save-dev detox detox-cli
```

### Configuration (package.json)

```json
{
  "detox": {
    "test-runner": "jest",
    "configurations": {
      "android.emu.debug": {
        "type": "android.emulator",
        "binaryPath": "android/app/build/outputs/apk/debug/app-debug.apk",
        "build": "cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug",
        "device": {
          "avdName": "Pixel_5_API_33"
        }
      }
    }
  }
}
```

### Example E2E Test

```javascript
describe('Prayer Times App E2E', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show onboarding screen on first launch', async () => {
    await expect(element(by.text('Hoş Geldiniz'))).toBeVisible();
    await element(by.id('start-button')).tap();
  });

  it('should request location permission', async () => {
    await expect(element(by.text('Konum İzni'))).toBeVisible();
    await element(by.text('Tamam')).tap();
  });

  it('should display prayer times after permission', async () => {
    await waitFor(element(by.id('prayer-times-list')))
      .toBeVisible()
      .withTimeout(5000);

    await expect(element(by.text('İmsak'))).toBeVisible();
    await expect(element(by.text('Öğle'))).toBeVisible();
  });

  it('should navigate to Qibla screen', async () => {
    await element(by.text('Kıble')).tap();
    await expect(element(by.id('compass-container'))).toBeVisible();
  });

  it('should show settings screen', async () => {
    await element(by.text('Ayarlar')).tap();
    await expect(element(by.text('Bildirimler'))).toBeVisible();
  });

  it('should toggle notification setting', async () => {
    await element(by.text('Ayarlar')).tap();
    await element(by.id('notification-toggle')).tap();

    // Verify toggle state changed
    await expect(element(by.id('notification-toggle'))).toHaveToggleValue(true);
  });
});
```

### Running Detox Tests

```bash
# Build the app
detox build -c android.emu.debug

# Run tests
detox test -c android.emu.debug
```

## 5. Alternative: Maestro (Easier Setup)

### Installation

```bash
# macOS/Linux
curl -Ls https://get.maestro.mobile.dev | bash

# Windows (via WSL)
wsl curl -Ls https://get.maestro.mobile.dev | bash
```

### Example Flow (maestro/prayer-times-flow.yaml)

```yaml
appId: com.prayer.times
---
- launchApp
- assertVisible: 'Hoş Geldiniz'
- tapOn: 'Başla'

# Location permission
- tapOn: 'Tamam'
- waitForAnimationToEnd

# Verify prayer times loaded
- assertVisible: 'İmsak'
- assertVisible: 'Öğle'
- assertVisible: 'İkindi'

# Navigate to Qibla
- tapOn: 'Kıble'
- assertVisible: 'Kıble Pusulası'

# Go to Settings
- tapOn: 'Ayarlar'
- assertVisible: 'Bildirimler'
- tapOn:
    id: 'notification-toggle'

# Verify toast message
- assertVisible: 'Ayarlar kaydedildi'
```

### Running Maestro

```bash
maestro test maestro/prayer-times-flow.yaml
```

## Test Coverage Goals

### Minimum Acceptable

- Unit: 70% coverage
- Components: 60% coverage
- Integration: Key user flows covered

### Ideal Target

- Unit: 85% coverage
- Components: 80% coverage
- E2E: All critical paths tested

## Running All Tests

### Quick Test (Unit + Component)

```bash
npm test
```

### With Coverage Report

```bash
npm run test:coverage
```

### Watch Mode (Development)

```bash
npm run test:watch
```

### Verbose Output (Debugging)

```bash
npm run test:verbose
```

## Continuous Integration (CI)

### GitHub Actions Example (.github/workflows/test.yml)

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm install

      - name: Run unit tests
        run: npm run test:unit

      - name: Run component tests
        run: npm run test:components

      - name: Generate coverage
        run: npm run test:coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
```

## Best Practices

### 1. Test Naming

```javascript
// Good
it('should calculate prayer times for Istanbul coordinates', () => {});

// Bad
it('test1', () => {});
```

### 2. Arrange-Act-Assert Pattern

```javascript
it('should format time correctly', () => {
  // Arrange
  const input = '05:30';

  // Act
  const result = formatTime(input);

  // Assert
  expect(result).toBe('05:30 AM');
});
```

### 3. Mock External Dependencies

```javascript
jest.mock('@react-native-community/geolocation', () => ({
  getCurrentPosition: jest.fn(success => {
    success({ coords: { latitude: 41.0082, longitude: 28.9784 } });
  }),
}));
```

### 4. Test One Thing Per Test

```javascript
// Good
it('should validate email format', () => {
  expect(isValidEmail('test@example.com')).toBe(true);
});

it('should reject invalid email', () => {
  expect(isValidEmail('invalid')).toBe(false);
});

// Bad
it('should validate email', () => {
  expect(isValidEmail('test@example.com')).toBe(true);
  expect(isValidEmail('invalid')).toBe(false);
  expect(isValidEmail('')).toBe(false);
  // Too many assertions
});
```

### 5. Use Descriptive Mocks

```javascript
const mockPrayerTimes = {
  Fajr: '05:30',
  Sunrise: '07:00',
  Dhuhr: '12:30',
  Asr: '15:45',
  Maghrib: '18:00',
  Isha: '19:30',
};
```

## Debugging Tests

### Run Single Test File

```bash
npm test -- __tests__/services/api.test.js
```

### Run Tests Matching Pattern

```bash
npm test -- --testNamePattern="calculatePrayerTimes"
```

### Debug in VS Code

Add to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--no-cache"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

## Common Issues

### Mock Not Working

```javascript
// Must be before any imports
jest.mock('module-name');

// Then import
import { function } from 'module-name';
```

### Async Test Timeout

```javascript
it('should fetch data', async () => {
  // Increase timeout for slow operations
  const result = await fetchData();
  expect(result).toBeDefined();
}, 10000); // 10 second timeout
```

### React Native Component Not Found

```javascript
// Add to jest.setup.js
jest.mock('react-native/Libraries/Components/...');
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Detox Documentation](https://wix.github.io/Detox/)
- [Maestro Documentation](https://maestro.mobile.dev/)
