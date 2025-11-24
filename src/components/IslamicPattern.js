import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';

/**
 * IslamicPattern Component
 * Bright, artistic Islamic geometric patterns for backgrounds
 */
const IslamicPattern = ({ isDark = false, variant = 'geometric' }) => {
  if (variant === 'geometric') {
    return (
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          {/* Repeating Islamic Geometric Pattern */}
          <Pattern
            id="islamicPattern"
            x="0"
            y="0"
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Star Pattern */}
            <G opacity={isDark ? 0.15 : 0.25}>
              {/* Center Star */}
              <Path
                d="M60,30 L65,50 L85,50 L70,60 L75,80 L60,70 L45,80 L50,60 L35,50 L55,50 Z"
                fill={isDark ? '#C1A45A' : '#D4B676'}
                opacity="0.6"
              />

              {/* Corner Stars */}
              <Path
                d="M10,10 L13,20 L23,20 L15,25 L18,35 L10,30 L2,35 L5,25 L-3,20 L7,20 Z"
                fill={isDark ? '#B8944A' : '#E4C88C'}
                opacity="0.5"
              />
              <Path
                d="M110,10 L113,20 L123,20 L115,25 L118,35 L110,30 L102,35 L105,25 L97,20 L107,20 Z"
                fill={isDark ? '#B8944A' : '#E4C88C'}
                opacity="0.5"
              />
              <Path
                d="M10,110 L13,120 L23,120 L15,125 L18,135 L10,130 L2,135 L5,125 L-3,120 L7,120 Z"
                fill={isDark ? '#B8944A' : '#E4C88C'}
                opacity="0.5"
              />
              <Path
                d="M110,110 L113,120 L123,120 L115,125 L118,135 L110,130 L102,135 L105,125 L97,120 L107,120 Z"
                fill={isDark ? '#B8944A' : '#E4C88C'}
                opacity="0.5"
              />

              {/* Decorative Circles */}
              <Circle
                cx="60"
                cy="15"
                r="3"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />
              <Circle
                cx="60"
                cy="105"
                r="3"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />
              <Circle
                cx="15"
                cy="60"
                r="3"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />
              <Circle
                cx="105"
                cy="60"
                r="3"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />

              {/* Connecting Lines */}
              <Path
                d="M30,30 L90,30 L90,90 L30,90 Z"
                stroke={isDark ? '#C1A45A' : '#D4B676'}
                strokeWidth="0.5"
                fill="none"
                opacity="0.5"
              />
              <Path
                d="M40,60 L60,40 L80,60 L60,80 Z"
                stroke={isDark ? '#D4B676' : '#E4C88C'}
                strokeWidth="0.5"
                fill="none"
                opacity="0.6"
              />
            </G>
          </Pattern>
        </Defs>

        {/* Apply Pattern */}
        <Rect width="100%" height="100%" fill="url(#islamicPattern)" />
      </Svg>
    );
  }

  if (variant === 'floral') {
    return (
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id="floralPattern"
            x="0"
            y="0"
            width="100"
            height="100"
            patternUnits="userSpaceOnUse"
          >
            <G opacity={isDark ? 0.1 : 0.18}>
              {/* Arabesque Curves */}
              <Path
                d="M50,20 Q60,30 50,40 Q40,30 50,20"
                fill={isDark ? '#C1A45A' : '#E4C88C'}
                opacity="0.7"
              />
              <Path
                d="M50,60 Q60,70 50,80 Q40,70 50,60"
                fill={isDark ? '#B8944A' : '#D4B676'}
                opacity="0.7"
              />
              <Path
                d="M20,50 Q30,60 40,50 Q30,40 20,50"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />
              <Path
                d="M60,50 Q70,60 80,50 Q70,40 60,50"
                fill={isDark ? '#C7A45D' : '#F0D89C'}
                opacity="0.7"
              />

              {/* Dots */}
              <Circle
                cx="50"
                cy="50"
                r="2"
                fill={isDark ? '#D4B676' : '#C7A45D'}
                opacity="0.8"
              />
              <Circle
                cx="25"
                cy="25"
                r="1.5"
                fill={isDark ? '#C1A45A' : '#B8944A'}
                opacity="0.6"
              />
              <Circle
                cx="75"
                cy="25"
                r="1.5"
                fill={isDark ? '#C1A45A' : '#B8944A'}
                opacity="0.6"
              />
              <Circle
                cx="25"
                cy="75"
                r="1.5"
                fill={isDark ? '#C1A45A' : '#B8944A'}
                opacity="0.6"
              />
              <Circle
                cx="75"
                cy="75"
                r="1.5"
                fill={isDark ? '#C1A45A' : '#B8944A'}
                opacity="0.6"
              />
            </G>
          </Pattern>
        </Defs>

        <Rect width="100%" height="100%" fill="url(#floralPattern)" />
      </Svg>
    );
  }

  // Mandala variant
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <Pattern
          id="mandalaPattern"
          x="0"
          y="0"
          width="150"
          height="150"
          patternUnits="userSpaceOnUse"
        >
          <G opacity={isDark ? 0.12 : 0.22}>
            {/* Central Mandala */}
            <Circle
              cx="75"
              cy="75"
              r="30"
              stroke={isDark ? '#C1A45A' : '#D4B676'}
              strokeWidth="1.5"
              fill="none"
              opacity="0.6"
            />
            <Circle
              cx="75"
              cy="75"
              r="20"
              stroke={isDark ? '#D4B676' : '#E4C88C'}
              strokeWidth="1"
              fill="none"
              opacity="0.7"
            />
            <Circle
              cx="75"
              cy="75"
              r="10"
              stroke={isDark ? '#C7A45D' : '#F0D89C'}
              strokeWidth="0.8"
              fill="none"
              opacity="0.8"
            />

            {/* Radiating Lines */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const x1 = 75 + Math.cos(rad) * 10;
              const y1 = 75 + Math.sin(rad) * 10;
              const x2 = 75 + Math.cos(rad) * 30;
              const y2 = 75 + Math.sin(rad) * 30;

              return (
                <Path
                  key={i}
                  d={`M${x1},${y1} L${x2},${y2}`}
                  stroke={isDark ? '#C1A45A' : '#D4B676'}
                  strokeWidth="0.8"
                  opacity="0.6"
                />
              );
            })}

            {/* Decorative Petals */}
            {[0, 60, 120, 180, 240, 300].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 75 + Math.cos(rad) * 40;
              const cy = 75 + Math.sin(rad) * 40;

              return (
                <Circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="5"
                  fill={isDark ? '#B8944A' : '#E4C88C'}
                  opacity="0.7"
                />
              );
            })}
          </G>
        </Pattern>
      </Defs>

      <Rect width="100%" height="100%" fill="url(#mandalaPattern)" />
    </Svg>
  );
};

const styles = StyleSheet.create({});

export default React.memo(IslamicPattern);
