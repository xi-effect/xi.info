'use client';

import { useEffect, useRef } from 'react';

import { trackMetrikaGoal } from 'lib/analytics';
import type { CampaignSnapshotT } from 'lib/pricing/model';

import { FloatingSnowflake } from './FloatingSnowflake';
import { useSnowPreference } from './SnowPreference';

export const NewYearBanner = ({ campaign }: { campaign: CampaignSnapshotT }) => {
  const { enabled: snowOn } = useSnowPreference();
  const ref = useRef<HTMLElement>(null);
  const tracked = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || tracked.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || tracked.current) return;
        tracked.current = true;
        trackMetrikaGoal('promo_banner_view', {
          campaign_id: campaign.id,
          campaign_active: true,
          placement: 'prices',
        });
        observer.disconnect();
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [campaign.id]);

  return (
    <aside
      ref={ref}
      className="relative mb-5 overflow-hidden rounded-[28px] border border-brand-20 bg-brand-0 px-5 py-4 text-gray-100 sm:mb-6 sm:rounded-4xl sm:px-7 sm:py-10"
    >
      {snowOn ? (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[46%] max-w-[320px]"
          aria-hidden
        >
          <FloatingSnowflake
            index={1}
            motion="drift"
            rotate={12}
            delay={0}
            className="absolute top-1 right-4 hidden size-20 sm:block sm:size-28"
          />
          <FloatingSnowflake
            index={6}
            motion="sway"
            rotate={-8}
            delay={0.6}
            className="absolute top-8 right-28 hidden size-11 sm:block sm:right-36 sm:size-16"
          />
          <FloatingSnowflake
            index={9}
            motion="bob"
            rotate={18}
            delay={1.1}
            className="absolute right-6 bottom-1 hidden size-14 sm:block sm:size-20"
          />
          <FloatingSnowflake
            index={12}
            motion="wobble"
            rotate={-14}
            delay={0.3}
            className="absolute right-32 bottom-4 hidden size-10 sm:block"
          />
        </div>
      ) : null}
      <div className="relative z-10">
        <p className="text-m-base font-semibold tracking-[0.08em] text-brand-80 uppercase sm:pr-40 sm:text-s-base">
          {campaign.bannerKicker}
        </p>
        <h2 className="mt-1 text-[22px] leading-tight font-semibold tracking-tight text-pretty text-gray-100 sm:whitespace-nowrap sm:text-[clamp(19px,2.15vw,32px)]">
          {campaign.bannerTitle}
        </h2>
        <p
          className="invisible mt-4 hidden max-w-[40rem] whitespace-pre-line text-m-base leading-6 text-gray-80 sm:block"
          aria-hidden="true"
        >
          {campaign.bannerText}
        </p>
        {campaign.scheduleLabel ? (
          <p className="mt-3 text-m-base leading-6 font-medium text-brand-100 sm:mt-2 sm:text-s-base sm:leading-5">
            {campaign.scheduleLabel}
          </p>
        ) : null}
      </div>
    </aside>
  );
};
