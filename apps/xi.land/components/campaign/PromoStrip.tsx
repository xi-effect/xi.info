'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

import { trackMetrikaGoal } from 'lib/analytics';
import type { CampaignSnapshotT } from 'lib/pricing/model';

import { FloatingSnowflake, type SnowflakeMotionT } from './FloatingSnowflake';

const STRIP_FLAKES: {
  index: number;
  left: string;
  top: string;
  size: string;
  opacity: string;
  motion: SnowflakeMotionT;
  rotate: number;
  delay: number;
  wide?: boolean;
}[] = [
  {
    index: 1,
    left: '1%',
    top: '-8px',
    size: 'size-8',
    opacity: 'opacity-80',
    motion: 'bob',
    rotate: -16,
    delay: 0,
  },
  {
    index: 4,
    left: '6%',
    top: '18px',
    size: 'size-5',
    opacity: 'opacity-55',
    motion: 'spin',
    rotate: 10,
    delay: 0.3,
  },
  {
    index: 7,
    left: '11%',
    top: '0px',
    size: 'size-6',
    opacity: 'opacity-65',
    motion: 'sway',
    rotate: 14,
    delay: 0.8,
  },
  {
    index: 2,
    left: '17%',
    top: '16px',
    size: 'size-4',
    opacity: 'opacity-45',
    motion: 'wobble',
    rotate: -8,
    delay: 0.2,
    wide: true,
  },
  {
    index: 11,
    left: '23%',
    top: '-6px',
    size: 'size-7',
    opacity: 'opacity-40',
    motion: 'drift',
    rotate: 18,
    delay: 1,
    wide: true,
  },
  {
    index: 5,
    left: '31%',
    top: '14px',
    size: 'size-5',
    opacity: 'opacity-50',
    motion: 'bob',
    rotate: -12,
    delay: 0.5,
    wide: true,
  },
  {
    index: 9,
    left: '39%',
    top: '-4px',
    size: 'size-4',
    opacity: 'opacity-30',
    motion: 'spin',
    rotate: 4,
    delay: 1.1,
    wide: true,
  },
  {
    index: 3,
    left: '47%',
    top: '18px',
    size: 'size-4',
    opacity: 'opacity-25',
    motion: 'sway',
    rotate: -6,
    delay: 0.4,
    wide: true,
  },
  {
    index: 8,
    left: '55%',
    top: '-8px',
    size: 'size-5',
    opacity: 'opacity-30',
    motion: 'drift',
    rotate: 12,
    delay: 0.9,
    wide: true,
  },
  {
    index: 6,
    left: '64%',
    top: '12px',
    size: 'size-6',
    opacity: 'opacity-40',
    motion: 'wobble',
    rotate: 8,
    delay: 0.15,
    wide: true,
  },
  {
    index: 12,
    left: '73%',
    top: '-2px',
    size: 'size-5',
    opacity: 'opacity-55',
    motion: 'bob',
    rotate: -20,
    delay: 0.7,
  },
  {
    index: 10,
    left: '81%',
    top: '16px',
    size: 'size-7',
    opacity: 'opacity-45',
    motion: 'sway',
    rotate: 6,
    delay: 1.3,
    wide: true,
  },
  {
    index: 1,
    left: '89%',
    top: '-6px',
    size: 'size-6',
    opacity: 'opacity-60',
    motion: 'drift',
    rotate: 16,
    delay: 0.25,
  },
  {
    index: 8,
    left: '95%',
    top: '10px',
    size: 'size-8',
    opacity: 'opacity-70',
    motion: 'spin',
    rotate: -8,
    delay: 0.6,
  },
];

export const PromoStrip = ({ campaign }: { campaign: CampaignSnapshotT }) => {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    trackMetrikaGoal('promo_banner_view', {
      campaign_id: campaign.id,
      campaign_active: true,
      placement: 'header',
    });
  }, [campaign.id]);

  return (
    <div className="relative flex h-14 items-center justify-center overflow-hidden bg-brand-80 px-4 text-brand-0 md:h-10">
      {STRIP_FLAKES.map((flake) => (
        <FloatingSnowflake
          key={`${flake.index}-${flake.left}`}
          index={flake.index}
          tone="light"
          motion={flake.motion}
          rotate={flake.rotate}
          delay={flake.delay}
          className={`absolute ${flake.size} ${flake.opacity} ${flake.wide ? 'hidden md:block' : ''}`}
          style={{ left: flake.left, top: flake.top }}
        />
      ))}
      <div className="relative z-10 flex max-w-full min-w-0 items-center gap-3">
        <p className="truncate text-[13px] leading-4 font-medium md:text-s-base">
          {campaign.stripText}
        </p>
        <Link
          href="/prices"
          onClick={() =>
            trackMetrikaGoal('promo_banner_click', {
              campaign_id: campaign.id,
              campaign_active: true,
              placement: 'header',
            })
          }
          className="inline-flex shrink-0 items-center rounded-full bg-brand-0 px-3 py-1 text-[13px] leading-5 font-semibold text-brand-100"
        >
          Подробнее
        </Link>
      </div>
    </div>
  );
};
