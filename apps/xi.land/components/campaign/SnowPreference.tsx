'use client';

import { createContext, useContext, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { cn } from '@xipkg/utils';

import { useCampaign } from './CampaignProvider';
import { SnowflakeMark } from './SnowflakeMark';

const SnowPreferenceContext = createContext<{
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
} | null>(null);

export const SnowPreferenceProvider = ({ children }: { children: React.ReactNode }) => {
  const [enabled, setEnabled] = useState(true);

  return (
    <SnowPreferenceContext.Provider value={{ enabled, setEnabled }}>
      {children}
    </SnowPreferenceContext.Provider>
  );
};

export const useSnowPreference = () => {
  const value = useContext(SnowPreferenceContext);

  return value ?? { enabled: true, setEnabled: () => {} };
};

export const SnowToggle = () => {
  const pathname = usePathname();
  const campaign = useCampaign();
  const reduceMotion = useReducedMotion();
  const { enabled, setEnabled } = useSnowPreference();

  if (pathname !== '/prices' || !campaign.snow || reduceMotion) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 hidden items-center gap-2 rounded-full border border-gray-10 bg-gray-0 py-1.5 pr-2 pl-2.5 shadow-[0px_8px_24px_rgba(17,24,39,0.12)] md:flex">
      <SnowflakeMark
        index={1}
        className={cn('size-6 transition-opacity', enabled ? 'opacity-100' : 'opacity-35')}
      />
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={enabled ? 'Выключить снежинки' : 'Включить снежинки'}
        onClick={() => setEnabled(!enabled)}
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          enabled ? 'bg-brand-80' : 'bg-gray-20',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform',
            enabled && 'translate-x-5',
          )}
        />
      </button>
    </div>
  );
};
