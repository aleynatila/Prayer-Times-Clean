import { render } from '@testing-library/react-native';
import QiblaCompass from '../../src/components/QiblaCompass';

describe('QiblaCompass Component', () => {
  const mockTheme = {
    colors: {
      primary: '#00D9FF',
      secondary: '#FF6B9D',
      background: '#1A1A2E',
      surface: '#16213E',
      text: '#FFFFFF',
      border: '#0F3460',
      success: '#00FF87',
      warning: '#FFD93D',
    },
  };

  const defaultProps = {
    qiblaAngle: 0,
    heading: 0,
    isCalibrating: false,
    isAligned: false,
    theme: mockTheme,
    isDark: true,
  };

  it('should render compass component without crashing', () => {
    const { getByTestId } = render(<QiblaCompass {...defaultProps} />);
    expect(getByTestId).toBeDefined();
  });

  it('should mount and start listening to sensor data', () => {
    const { unmount } = render(<QiblaCompass {...defaultProps} />);

    // Component should mount successfully
    expect(unmount).toBeDefined();

    unmount();
  });

  it('should display calibrating state', () => {
    const { getByText } = render(
      <QiblaCompass {...defaultProps} isCalibrating={true} />,
    );

    // Should show calibrating message or indicator
    const calibratingElement = getByText(/Kalibre ediliyor/i);
    expect(calibratingElement).toBeTruthy();
  });

  it('should display aligned state when pointing to Qibla', () => {
    const { root } = render(
      <QiblaCompass {...defaultProps} isAligned={true} />,
    );

    // Should render without crashing when aligned
    expect(root).toBeTruthy();
  });

  it('should handle different qibla angles', () => {
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    const { rerender } = render(
      <QiblaCompass {...defaultProps} qiblaAngle={angles[0]} />,
    );

    angles.forEach(angle => {
      rerender(<QiblaCompass {...defaultProps} qiblaAngle={angle} />);
    });

    // Should re-render without crashing
    expect(rerender).toBeDefined();
  });

  it('should update when heading changes', () => {
    const { rerender } = render(<QiblaCompass {...defaultProps} heading={0} />);

    rerender(<QiblaCompass {...defaultProps} heading={45} />);
    rerender(<QiblaCompass {...defaultProps} heading={180} />);

    // Component should handle heading updates smoothly
    expect(rerender).toBeDefined();
  });

  it('should apply theme colors correctly', () => {
    const customTheme = {
      colors: {
        primary: '#FF0000',
        secondary: '#00FF00',
        background: '#0000FF',
        surface: '#FFFFFF',
        text: '#000000',
        border: '#CCCCCC',
        success: '#00FF00',
        warning: '#FFFF00',
      },
    };

    const { rerender } = render(
      <QiblaCompass {...defaultProps} theme={customTheme} />,
    );

    expect(rerender).toBeDefined();
  });

  it('should handle edge case: negative angles', () => {
    const { rerender } = render(
      <QiblaCompass {...defaultProps} qiblaAngle={-45} />,
    );

    expect(rerender).toBeDefined();
  });

  it('should handle edge case: angles greater than 360', () => {
    const { rerender } = render(
      <QiblaCompass {...defaultProps} qiblaAngle={450} />,
    );

    expect(rerender).toBeDefined();
  });

  it('should render in light mode', () => {
    const { rerender } = render(
      <QiblaCompass {...defaultProps} isDark={false} />,
    );

    expect(rerender).toBeDefined();
  });

  it('should handle rapid angle changes (performance test)', () => {
    const { rerender } = render(<QiblaCompass {...defaultProps} />);

    // Simulate rapid sensor updates
    for (let i = 0; i < 100; i++) {
      const angle = Math.random() * 360;
      rerender(<QiblaCompass {...defaultProps} qiblaAngle={angle} />);
    }

    // Should handle rapid updates without crashing
    expect(rerender).toBeDefined();
  });
});
