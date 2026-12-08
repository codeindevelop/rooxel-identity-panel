import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

/**
 * Global Vitest setup.
 *
 * - Mounts the jest-dom matchers (`toHaveTextContent`, `toBeInTheDocument`, …).
 * - Unmounts components between tests so React effects never leak across cases.
 * - Patches jsdom's missing `matchMedia` used by theme/light-dark handling.
 */

afterEach(() => {
  cleanup();
});

if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}
