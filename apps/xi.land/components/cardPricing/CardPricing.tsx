'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button } from '@xipkg/button';
import { cn, useMediaQuery } from '@xipkg/utils';
import { Check } from '@xipkg/icons';
import { motion, useReducedMotion } from 'motion/react';

import { trackMetrikaGoal } from 'lib/analytics';
import { SIGNUP_URL, getSubscribeProUrl } from 'lib/app_urls';
import { PRO_PERIODS, type ProPeriodDaysT } from 'lib/pricing/config';
import { formatRub, getProPeriodQuote } from 'lib/pricing/model';

import { useCampaign } from '../campaign/CampaignProvider';
import { useSnowPreference } from '../campaign/SnowPreference';
import { FloatingSnowflake } from '../campaign/FloatingSnowflake';
import type { CardPricingPropsT, PlanFeatureT } from './dataForPricing';

const MorphingPrice = ({
  value,
  className,
  reduceMotion,
}: {
  value: number;
  className: string;
  reduceMotion: boolean | null;
}) => {
  const [displayed, setDisplayed] = useState(value);
  const displayedRef = useRef(value);

  useEffect(() => {
    const from = displayedRef.current;
    if (from === value) return;

    const finish = () => {
      displayedRef.current = value;
      setDisplayed(value);
    };

    if (reduceMotion) {
      finish();
      return;
    }

    const start = performance.now();
    let frame = 0;
    let stopped = false;
    const tick = (now: number) => {
      if (stopped) return;
      const progress = Math.min(1, (now - start) / 420);
      const eased = 1 - (1 - progress) ** 3;
      const next = Math.round(from + (value - from) * eased);
      displayedRef.current = next;
      setDisplayed(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    const timer = window.setTimeout(() => {
      if (stopped) return;
      cancelAnimationFrame(frame);
      finish();
    }, 440);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [reduceMotion, value]);

  return <span className={cn('inline-block', className)}>{formatRub(displayed)}</span>;
};

const MorphingText = ({ text, className }: { text: string; className?: string }) => (
  <span key={text} className={cn('land-swap-in whitespace-nowrap', className)}>
    {text}
  </span>
);

const SoonBadge = ({ highlight }: { highlight: boolean }) => (
  <span
    className={cn(
      'ml-1.5 inline-flex shrink-0 -translate-y-px rounded-full px-2 py-0.5 align-middle text-[11px] leading-none font-semibold',
      highlight ? 'bg-brand-0 text-brand-100' : 'bg-gray-5 text-gray-70',
    )}
  >
    Скоро
  </span>
);

const FeatureItem = ({ feature, highlight }: { feature: PlanFeatureT; highlight: boolean }) => (
  <li className="flex items-start gap-2.5">
    <Check className={cn('mt-px size-5 shrink-0', highlight ? 'fill-brand-0' : 'fill-brand-80')} />
    <p className={cn('min-w-0 text-m-base leading-6', highlight ? 'text-brand-0' : 'text-gray-80')}>
      {feature.text}
      {feature.soon ? <SoonBadge highlight={highlight} /> : null}
    </p>
  </li>
);

const PeriodSwitcher = ({
  value,
  onChange,
  reduceMotion,
}: {
  value: ProPeriodDaysT;
  onChange: (next: ProPeriodDaysT) => void;
  reduceMotion: boolean | null;
}) => (
  <div
    role="radiogroup"
    aria-label="Период подписки"
    className="grid h-14 grid-cols-4 gap-1 rounded-2xl bg-brand-100 p-1.5"
  >
    {PRO_PERIODS.map((period) => {
      const selected = value === period.days;

      return (
        <button
          key={period.days}
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => onChange(period.days)}
          className={cn(
            'relative rounded-xl border-0 bg-transparent px-1 text-[13px] leading-none font-semibold whitespace-nowrap sm:text-m-base',
            selected ? 'text-brand-100' : 'text-brand-0 hover:bg-brand-0/15',
          )}
        >
          {selected ? (
            <motion.span
              inherit={false}
              layoutId="pricing-pro-period"
              className="absolute inset-0 rounded-xl bg-brand-0 shadow-sm"
              transition={
                reduceMotion ? { duration: 0 } : { type: 'spring', duration: 0.28, bounce: 0.12 }
              }
            />
          ) : null}
          <span className="relative z-10">{period.days} дней</span>
        </button>
      );
    })}
  </div>
);

export const CardPricing = ({
  id,
  name,
  highlight = false,
  description = '',
  price,
  caption = '',
  features = [],
  btn_name,
  href = SIGNUP_URL,
  onClickBtn,
  appearIndex = 0,
  periodDays: controlledPeriod,
  onPeriodChange,
}: CardPricingPropsT & {
  appearIndex?: number;
  periodDays?: ProPeriodDaysT;
  onPeriodChange?: (next: ProPeriodDaysT) => void;
}) => {
  const reduceMotion = useReducedMotion();
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const campaign = useCampaign();
  const { enabled: snowOn } = useSnowPreference();
  const isPro = id === 'pro';
  const [uncontrolledPeriod, setUncontrolledPeriod] = useState<ProPeriodDaysT>(90);
  const periodDays = controlledPeriod ?? uncontrolledPeriod;
  const quote = isPro ? getProPeriodQuote(periodDays, campaign.active) : null;

  const selectPeriod = (next: ProPeriodDaysT) => {
    if (next === periodDays) return;
    onPeriodChange?.(next);
    if (controlledPeriod === undefined) setUncontrolledPeriod(next);
    const nextQuote = getProPeriodQuote(next, campaign.active);
    trackMetrikaGoal('pro_period_select', {
      period_days: nextQuote.days,
      price: nextQuote.price,
      campaign_active: campaign.active,
      campaign_id: campaign.id,
    });
  };

  const buttonHref = quote ? getSubscribeProUrl(quote.appPeriod) : href;
  const isExternal = buttonHref.startsWith('http://') || buttonHref.startsWith('https://');

  const trackCheckout = () => {
    if (!quote) return;
    trackMetrikaGoal('pro_checkout_click', {
      period_days: quote.days,
      price: quote.price,
      campaign_active: campaign.active,
      campaign_id: campaign.id,
    });
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={
        reduceMotion || !canHover
          ? undefined
          : { y: -8, transition: { type: 'spring', stiffness: 420, damping: 28, delay: 0 } }
      }
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 28,
        delay: reduceMotion ? 0 : 0.1 * appearIndex,
      }}
      className={cn(
        'relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-[28px] border p-5 sm:rounded-4xl sm:p-6 md:row-span-6 md:grid md:grid-rows-subgrid',
        highlight
          ? 'border-brand-80 bg-brand-80 text-brand-0 shadow-[0px_24px_60px_rgba(69,84,201,0.28)]'
          : 'border-gray-10 bg-gray-0 text-gray-100 shadow-[0px_8px_32px_rgba(17,24,39,0.06)]',
        highlight && campaign.decorations && snowOn && 'ring-1 ring-brand-0/35',
      )}
    >
      {campaign.decorations && snowOn ? (
        <FloatingSnowflake
          index={highlight ? 4 : 11}
          tone={highlight ? 'light' : 'ink'}
          motion={highlight ? 'spin' : 'bob'}
          rotate={-8}
          className={cn(
            'absolute -top-3 -right-3 hidden size-16 sm:block sm:size-20',
            highlight ? 'opacity-35' : 'opacity-25',
          )}
        />
      ) : null}

      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
        <h2
          className={cn(
            'text-[26px] leading-none font-semibold sm:text-[32px]',
            highlight ? 'text-brand-0' : 'text-gray-100',
          )}
        >
          {name}
        </h2>
      </div>

      <p
        className={cn(
          'mt-2 text-pretty text-[17px] leading-6 sm:text-m-base',
          highlight ? 'text-brand-0/90' : 'text-gray-80',
        )}
      >
        {description}
      </p>

      {quote ? (
        <div className="mt-4">
          <PeriodSwitcher value={periodDays} onChange={selectPeriod} reduceMotion={reduceMotion} />
        </div>
      ) : (
        <div className="mt-4 flex h-16 shrink-0 items-center justify-center rounded-2xl bg-brand-0 px-4 text-center text-[20px] leading-6 font-medium text-brand-100 sm:h-14 sm:text-l-base">
          Бесплатно и навсегда
        </div>
      )}

      <div className="mt-3 flex flex-col md:h-full" aria-live="polite">
        {!quote && caption ? (
          <p className="text-pretty text-[16px] leading-6 text-gray-70 sm:text-s-base sm:leading-5">
            {caption}
          </p>
        ) : null}
        {quote ? (
          <div className="flex h-8 items-baseline gap-2">
            {quote.showDiscount ? (
              <>
                <MorphingPrice
                  value={quote.listPrice}
                  reduceMotion={reduceMotion}
                  className="land-swap-in text-m-base leading-6 text-brand-0/90 line-through tabular-nums"
                />
                <MorphingText
                  text={`−${quote.discountPercent}%`}
                  className="text-m-base leading-6 font-semibold text-brand-0 tabular-nums"
                />
              </>
            ) : (
              <span className="text-m-base leading-6 whitespace-nowrap text-brand-0/80">
                стандартная стоимость
              </span>
            )}
          </div>
        ) : null}

        <div
          className={cn(
            'flex flex-nowrap items-end gap-x-2',
            quote ? 'mt-1 md:mt-auto' : 'mt-3 md:mt-auto',
          )}
        >
          <MorphingPrice
            value={quote ? quote.price : price}
            reduceMotion={reduceMotion}
            className={cn(
              'inline-block text-[32px] leading-none font-semibold tracking-tight tabular-nums sm:text-[44px]',
              highlight ? 'text-brand-0' : 'text-gray-100',
            )}
          />
          {quote ? (
            <MorphingText
              text={`за ${quote.days} дней`}
              className="mb-1 text-m-base text-brand-0/90"
            />
          ) : null}
        </div>
      </div>

      <Button
        asChild={!onClickBtn}
        size="l"
        variant={highlight ? 'ghost' : 'primary'}
        onClick={onClickBtn}
        className={cn(
          'mt-5 !h-11 w-full shrink-0 self-start rounded-2xl py-0 text-[16px] font-medium sm:mt-8 sm:!h-12 sm:text-m-base',
          !reduceMotion &&
            'max-md:active:scale-[0.99] md:transition-transform md:duration-200 md:hover:scale-[1.015] md:active:scale-[0.99]',
          highlight
            ? 'border-0 bg-brand-0 text-brand-100 hover:bg-gray-0'
            : 'text-brand-0 shadow-[0px_4px_16px_rgba(69,84,201,0.2)]',
        )}
      >
        {onClickBtn ? (
          btn_name
        ) : isExternal ? (
          <a
            href={buttonHref}
            onClick={trackCheckout}
            className="inline-flex h-full w-full items-center justify-center"
          >
            {btn_name}
          </a>
        ) : (
          <Link
            href={buttonHref}
            onClick={trackCheckout}
            className="inline-flex h-full w-full items-center justify-center"
          >
            {btn_name}
          </Link>
        )}
      </Button>

      <div className="flex min-w-0 flex-col gap-3">
        <div
          className={cn(
            'mt-5 mb-4 h-px w-full self-start',
            highlight ? 'bg-brand-0/40' : 'bg-gray-10',
          )}
        />
        <span
          className={cn(
            'text-xs-base font-semibold tracking-[0.08em] uppercase',
            highlight ? 'text-brand-0/80' : 'text-gray-50',
          )}
        >
          Что входит
        </span>
        <ul className="flex flex-col gap-2.5">
          {features.map((feature) => (
            <FeatureItem key={feature.text} feature={feature} highlight={highlight} />
          ))}
        </ul>
      </div>
    </motion.article>
  );
};
