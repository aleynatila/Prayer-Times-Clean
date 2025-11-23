// React Native Testing Library setup
// Note: @testing-library/react-native v12.4+ has built-in matchers

// Silence specific warnings and errors
const originalConsoleWarn = console.warn;
const originalConsoleError = console.error;

console.warn = (...args) => {
  const warningMessage = args[0];
  if (
    typeof warningMessage === 'string' &&
    (warningMessage.includes('useNativeDriver') ||
      warningMessage.includes('Animated:'))
  ) {
    return;
  }
  originalConsoleWarn.apply(console, args);
};

console.error = (...args) => {
  const errorMessage = args[0];
  if (
    typeof errorMessage === 'string' &&
    (errorMessage.includes('inside a test was not wrapped in act') ||
      errorMessage.includes('Animated(View)'))
  ) {
    return;
  }
  originalConsoleError.apply(console, args);
};
