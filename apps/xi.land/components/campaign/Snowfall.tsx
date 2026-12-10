'use client';

import { useEffect, useState } from 'react';
import SnowfallLib from 'react-snowfall';
import { useReducedMotion } from 'motion/react';
import { useMediaQuery } from '@xipkg/utils';

import { useCampaign } from './CampaignProvider';
import { fallingSnowflakeMarkup } from './snowflakeArt';

const loadImages = (markup: readonly string[]) =>
  Promise.all(
    markup.map(
      (svg) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('snowflake'));
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }),
    ),
  );

export const Snowfall = () => {
  const campaign = useCampaign();
  const reduceMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [images, setImages] = useState<HTMLImageElement[] | null>(null);

  useEffect(() => {
    if (!campaign.snow || reduceMotion) return;

    let cancelled = false;
    loadImages(fallingSnowflakeMarkup)
      .then((loaded) => {
        if (!cancelled) setImages(loaded);
      })
      .catch(() => {
        if (!cancelled) setImages([]);
      });

    return () => {
      cancelled = true;
    };
  }, [campaign.snow, reduceMotion]);

  if (!campaign.snow || reduceMotion || !images?.length) return null;

  return (
    <div className="land-snowfall" aria-hidden="true">
      <SnowfallLib
        images={images}
        snowflakeCount={isMobile ? 14 : 26}
        radius={isMobile ? [8, 16] : [12, 26]}
        speed={[0.25, 1.45]}
        wind={[-0.45, 0.85]}
        rotationSpeed={[-1, 1]}
        opacity={[0.72, 1]}
      />
    </div>
  );
};
