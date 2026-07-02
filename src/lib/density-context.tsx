import React, { createContext, useContext, useState, useEffect } from 'react';

type DensityType = 'comfortable' | 'compact';

interface DensityContextType {
  density: DensityType;
  setDensity: (density: DensityType) => void;
  toggleDensity: () => void;
}

const DensityContext = createContext<DensityContextType | undefined>(undefined);

export function DensityProvider({ children }: { children: React.ReactNode }) {
  const [density, setDensityState] = useState<DensityType>(() => {
    const saved = localStorage.getItem('app-density');
    return (saved as DensityType) || 'comfortable';
  });

  const setDensity = (newDensity: DensityType) => {
    setDensityState(newDensity);
    localStorage.setItem('app-density', newDensity);
  };

  const toggleDensity = () => {
    setDensity(density === 'comfortable' ? 'compact' : 'comfortable');
  };

  return (
    <DensityContext.Provider value={{ density, setDensity, toggleDensity }}>
      {children}
    </DensityContext.Provider>
  );
}

export function useDensity() {
  const context = useContext(DensityContext);
  if (context === undefined) {
    throw new Error('useDensity must be used within a DensityProvider');
  }
  return context;
}
