import { describe, expect, it } from 'vitest';

import { aliases } from '../../vitest.config';
import tsconfigRoot from '../../tsconfig.json';

/**
 * Guards the alias contract between Vitest and TypeScript / Next.js.
 *
 * Vitest resolves modules through `vitest.config.ts` while Next.js and `tsc`
 * resolve them through `tsconfig.json` `paths`. This test fails immediately
 * if the two lists drift.
 */

type PathsMap = Record<string, string[]>;
type CompilerOptions = { paths?: PathsMap; baseUrl?: string };

const rootCompilerOptions = tsconfigRoot.compilerOptions as CompilerOptions;

/** All aliases live under `<project>/src`, so the project root is derivable. */
const projectRoot = aliases['@'].replace(/[/\\]src$/, '');

/** Convert a bundler alias key (`@app`) to its tsconfig form (`@app/*`). */
const asTsconfigKey = (alias: string) => (alias === '@' ? '@/*' : `${alias}/*`);

/** Convert an absolute alias target to the relative `paths` form tsc requires. */
const asTsconfigValue = (absolute: string) =>
  `./${absolute.slice(projectRoot.length + 1).replace(/\\/g, '/')}/*`;

const expectedPaths = (): PathsMap =>
  Object.fromEntries(
    Object.entries(aliases).map(([alias, value]) => [
      asTsconfigKey(alias),
      [asTsconfigValue(value as string)],
    ])
  );

describe('path aliases', () => {
  it('declares every test alias in tsconfig.json', () => {
    const paths = rootCompilerOptions.paths ?? {};
    for (const alias of Object.keys(aliases)) {
      const key = asTsconfigKey(alias);
      expect(paths[key], `missing tsconfig.json paths entry "${key}"`).toBeDefined();
    }
  });

  it('keeps tsconfig.json paths in sync with vitest aliases', () => {
    expect(rootCompilerOptions.paths).toEqual(expectedPaths());
  });

  it('never declares a deprecated baseUrl', () => {
    expect(rootCompilerOptions.baseUrl).toBeUndefined();
  });

  it('declares no alias that is not under src/', () => {
    for (const value of Object.values(aliases) as string[]) {
      expect(value.startsWith(`${projectRoot}/src`)).toBe(true);
    }
  });
});
