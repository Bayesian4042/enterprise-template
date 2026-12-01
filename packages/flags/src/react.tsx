'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { FlagName } from './definitions.js';
import { isEnabled, type FlagStates } from './evaluate.js';

const FlagContext = createContext<FlagStates>({});

export function FlagProvider({
  states,
  children,
}: {
  states: FlagStates;
  children: ReactNode;
}) {
  return <FlagContext.Provider value={states}>{children}</FlagContext.Provider>;
}

export function useFlag(name: FlagName): boolean {
  const states = useContext(FlagContext);

  return isEnabled(states, name);
}
