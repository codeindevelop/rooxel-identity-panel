'use client';

import * as React from 'react';

/**
 * SolarProvider configuration and context
 * Provides Solar Icons V2 Line Duotone configuration across the application
 */
export interface SolarConfig {
  /** Default icon size */
  size?: number | string;
  /** Default stroke width */
  strokeWidth?: number | string;
  /** Default color */
  color?: string;
  /** Default style (line, bold, duotone, broken, bulk, linear) */
  style?: 'line' | 'bold' | 'duotone' | 'broken' | 'bulk' | 'linear';
}

const defaultSolarConfig: SolarConfig = {
  size: 24,
  strokeWidth: 1.5,
  style: 'line', // Line Duotone is the required default
  color: 'currentColor',
};

const SolarContext = React.createContext<SolarConfig>(defaultSolarConfig);

interface SolarProviderProps {
  children: React.ReactNode;
  config?: Partial<SolarConfig>;
}

export function SolarProvider({ children, config = {} }: SolarProviderProps) {
  const mergedConfig = React.useMemo(
    () => ({
      ...defaultSolarConfig,
      ...config,
    }),
    [config]
  );

  return (
    <SolarContext.Provider value={mergedConfig}>
      {children}
    </SolarContext.Provider>
  );
}

/**
 * Hook to consume Solar configuration
 */
export function useSolarConfig() {
  return React.useContext(SolarContext);
}