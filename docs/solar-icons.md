# Solar Icons V2 Integration Guide

This document describes the Solar Icons V2 integration conventions and usage patterns for the ROOXEL Identity Panel project.

## Overview

The project uses `@solar-icons/react` v2.8.0 with the **Line Duotone** style for all iconography.

## V2 Import Convention (MANDATORY)

```typescript
// ✅ CORRECT - Path-based imports with Icon suffix for Line Duotone style
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';
import { UserIcon } from '@solar-icons/react/line-duotone/user';

// ❌ INCORRECT - Never use barrel imports
import { Home } from '@solar-icons/react';
import { Settings, User } from '@solar-icons/react';

// ❌ INCORRECT - Never use LineDuotone suffix on export names (style is in path)
import { HomeLineDuotone } from '@solar-icons/react/line-duotone/home';
import { SettingsLineDuotone } from '@solar-icons/react/line-duotone/settings';
```

### Key Rules

1. **Import via path**: `@solar-icons/react/line-duotone/<kebab-case-icon-name>`
2. **Named exports**: `{ IconName }Icon` (the style is specified in the import path, not the export name)
3. **Never use barrel imports**: `from '@solar-icons/react'`
4. **No style suffixes on exports**: Do not add `LineDuotone`, `Bold`, `Linear`, etc. to export names

## Central Icon Mapping

The project provides a centralized icon mapping in `src/core/icons/index.ts`:

```typescript
import { SolarIconMap, SolarIconName } from '@/core/icons';

// Use the map for semantic icon references
const icon = SolarIconMap['home'];  // Maps to HomeIcon
const settingsIcon = SolarIconMap['settings'];  // Maps to SettingsIcon
```

### Available Icon Mappings

| Semantic Name | Solar Icon | Export Name |
|--------------|------------|-------------|
| `home` | home | `HomeIcon` |
| `dashboard` | home | `HomeIcon` |
| `user` | user | `UserIcon` |
| `users` | user-rounded | `UserRoundedIcon` |
| `settings` | settings | `SettingsIcon` |
| `cog` | settings | `SettingsIcon` |
| `shield` | shield | `ShieldIcon` |
| `logout` | logout | `LogoutIcon` |
| `menu` | hamburger-menu | `HamburgerMenuIcon` |
| `close` | close | `CloseIcon` |
| `search` | search | `SearchIcon` |
| `refresh` | refresh | `RefreshIcon` |
| `check` | check | `CheckIcon` |
| `checkCircle` | check-circle | `CheckCircleIcon` |
| `danger` | danger | `DangerIcon` |
| `link` | link | `LinkIcon` |
| `externalLink` | link-circle | `LinkCircleIcon` |

## Icon Naming Differences from Lucide

Solar Icons V2 uses different icon names compared to Lucide React. Be aware of these differences:

| Lucide Name | Solar V2 Name |
|------------|---------------|
| `LogOut` | `Logout` |
| `Cog` | `Settings` |
| `WarningCircle` | `Danger` |
| `ExternalLink` | `LinkCircle` |
| `User` | `User` (same) |
| `Plus` | `Add` |

## Usage in Components

```tsx
// Direct import (when you need the raw component)
import { HomeIcon } from '@solar-icons/react/line-duotone/home';

// Using the centralized mapping
import { SolarIconMap } from '@/core/icons';

function MyComponent() {
  return (
    <button>
      <SolarIconMap['settings'] className="w-4 h-4" />
      Settings
    </button>
  );
}
```

## Available Icons

The complete list of available Line Duotone icons can be found in:
`node_modules/@solar-icons/react/dist/icons/line-duotone/`

To list all available icons:
```bash
ls node_modules/@solar-icons/react/dist/icons/line-duotone/ | sort
```

## Validation

An ESLint rule is configured to detect and prevent barrel imports from Solar Icons. If you see this error:

```
@solar-icons/react/barrel-import
Unexpected barrel import from @solar-icons/react. Use path-based imports instead.
```

Use the correct path-based import as shown in this document.

## References

- [Solar Icons Documentation](https://docs.solaricons.com/)
- [Solar Icons GitHub](https://github.com/thedancyangh/Solar-Icons)

## Migration Guide

If you're migrating from Lucide React or an older Solar Icons version:

1. Change import style from barrel to path-based
2. Update icon names according to the table above
3. Update export names to use `{ IconName }Icon` pattern (e.g., `HomeIcon`, `UserIcon`)
4. **Remove any `LineDuotone` suffix from export names** - the style is specified in the import path
5. Verify icons appear correctly in both light and dark modes

## Troubleshooting

### Icon Not Found

If you get a "Cannot find module" error:
- Verify the icon name matches the file in `node_modules/@solar-icons/react/dist/icons/line-duotone/`
- Check the spelling (Solar Icons uses kebab-case for file names)

### TypeScript Errors

If TypeScript complains about import names:
- Ensure you're using the correct export name: `{ IconName }Icon`
- Check that your IDE has TypeScript support enabled

### ESLint Error

If ESLint reports the `@solar-icons/react/barrel-import` error:
- Replace the barrel import with a path-based import
- Follow the convention documented in this file