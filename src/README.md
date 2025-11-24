# Source Directory Structure

This directory contains the core application source code organized in a modular structure.

## Directory Overview

```
src/
├── assets/          # Static assets
│   ├── fonts/       # Custom font files
│   └── images/      # Image resources
├── components/      # Reusable UI components
├── constants/       # Configuration and constants
├── contexts/        # React context providers
├── data/            # Static data files
├── hooks/           # Custom React hooks
├── locales/         # Translation files
├── screens/         # Screen components
├── services/        # Business logic and API services
├── theme/           # Theme configuration
└── utils/           # Utility functions
```

## Import Paths

The project supports both relative and absolute imports using TypeScript path aliases:

### Relative Imports

```javascript
import { Component } from '../components/Component';
```

### Absolute Imports (TypeScript)

```typescript
import { Component } from '@components/Component';
import { useHook } from '@hooks/useHook';
import { CONSTANT } from '@constants/constants';
```

## Available Path Aliases

- `@/*` - src directory root
- `@components/*` - UI components
- `@screens/*` - Screen components
- `@hooks/*` - Custom hooks
- `@services/*` - Services and API
- `@utils/*` - Utility functions
- `@contexts/*` - React contexts
- `@constants/*` - Configuration constants
- `@theme/*` - Theme configuration
- `@assets/*` - Static assets

## Guidelines

1. Place reusable components in `components/`
2. Place screen-specific components in `screens/`
3. Keep business logic in `services/`
4. Place shared hooks in `hooks/`
5. Store configuration in `constants/`
6. Keep utility functions in `utils/`
7. Place translations in `locales/`
8. Store static data in `data/`
