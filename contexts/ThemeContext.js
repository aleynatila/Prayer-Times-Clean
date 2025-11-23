import React from 'react';

/**
 * Standalone ThemeContext to avoid circular imports between App and screens
 */
const ThemeContext = React.createContext();

export default ThemeContext;
