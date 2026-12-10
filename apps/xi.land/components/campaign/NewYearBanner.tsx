'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { trackMetrikaGoal } from 'lib/analytics';
import type { CampaignSnapshotT } from 'lib/pricing/model';

import { SnowflakeMark } from './SnowflakeMark';

const BannerFlake = ({
  shape,
  color,
  className,
  delay,
  drift,
  rotation,
}: {
  shape: number;
  color: 'blue' | 'lilac';
  className: string;
  delay: number;
  drift: number;
  rotation: number;
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      className={className}
      animate={
        reduceMotion
          ? { rotate: rotation }
          : { y: [0, drift, 0], rotate: [rotation, rotation + 8, rotation] }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 5.5 + delay, delay, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <SnowflakeMark shape={shape} color={color} className="size-full" />
    </motion.span>
  );
};

export const NewYearBanner = ({ campaign }: { campaign: CampaignSnapshotT }) => {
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
      className="relative mb-5 overflow-hidden rounded-[28px] border border-brand-20 bg-brand-0 px-5 py-6 text-gray-100 sm:mb-6 sm:rounded-4xl sm:px-7 sm:py-10"
    >
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[46%] max-w-[320px]"
        aria-hidden
      >
        <BannerFlake
          shape={0}
          color="blue"
          delay={0}
          drift={-7}
          rotation={12}
          className="absolute top-2 right-5 block size-16 sm:size-24"
        />
        <BannerFlake
          shape={2}
          color="lilac"
          delay={0.6}
          drift={6}
          rotation={-8}
          className="absolute top-7 right-24 block size-10 sm:right-28 sm:size-14"
        />
        <BannerFlake
          shape={1}
          color="blue"
          delay={1.1}
          drift={-5}
          rotation={18}
          className="absolute right-8 bottom-1 block size-12 sm:size-[4.5rem]"
        />
        <BannerFlake
          shape={3}
          color="lilac"
          delay={0.3}
          drift={4}
          rotation={-14}
          className="absolute right-28 bottom-3 hidden size-9 sm:block"
        />
      </div>
      <div className="relative z-10">
        <p className="pr-28 text-s-base font-semibold tracking-[0.08em] text-brand-80 uppercase sm:pr-40">
          {campaign.bannerKicker}
        </p>
        <h2 className="mt-1 whitespace-nowrap text-[clamp(19px,2.15vw,32px)] leading-tight font-semibold tracking-tight text-gray-100">
          {campaign.bannerTitle}
        </h2>
        <p className="mt-4 max-w-[40rem] whitespace-pre-line text-m-base leading-6 text-gray-80">
          {campaign.bannerText}
        </p>
        {campaign.scheduleLabel ? (
          <p className="mt-2 text-s-base leading-5 font-medium text-brand-100">
            {campaign.scheduleLabel}
          </p>
        ) : null}
      </div>
    </aside>
  );
};
