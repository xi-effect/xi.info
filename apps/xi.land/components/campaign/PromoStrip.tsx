'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

import { trackMetrikaGoal } from 'lib/analytics';
import type { CampaignSnapshotT } from 'lib/pricing/model';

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
    <div className="flex h-14 items-center gap-3 bg-brand-80 px-4 text-brand-0 md:h-10">
      <p className="min-w-0 flex-1 text-[13px] leading-4 font-medium md:text-center md:text-s-base">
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
  );
};
