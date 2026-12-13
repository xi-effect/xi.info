import {
  NEW_YEAR_CAMPAIGN,
  PRO_MONTHLY_PRICE,
  PRO_PERIODS,
  type ProAppPeriodT,
  type ProPeriodConfigT,
  type ProPeriodDaysT,
} from './config';

const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000;

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

export type ProPeriodQuoteT = {
  days: ProPeriodDaysT;
  appPeriod: ProAppPeriodT;
  listPrice: number;
  price: number;
  discountPercent: number;
  /** Подпись скидки рядом с зачёркнутой ценой, например «−38%». */
  discountLabel: string | null;
  savingsRub: number;
  equivalentPer30: number | null;
  showDiscount: boolean;
  discountNote: string | null;
  renewalNote: string;
};

export type CampaignSnapshotT = {
  id: string;
  active: boolean;
  snow: boolean;
  decorations: boolean;
  maxSavingsPercent: number;
  scheduleLabel: string | null;
  stripText: string;
  bannerKicker: string;
  bannerTitle: string;
};

export const formatRub = (price: number) => {
  const grouped = String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${grouped}\u00A0₽`;
};

const parseMoscowDateTime = (value: string, bound: 'start' | 'end') => {
  const trimmed = value.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const normalized = dateOnly ? `${trimmed}T${bound === 'end' ? '23:59:59' : '00:00:00'}` : trimmed;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(normalized);

  if (!match) {
    throw new Error(`Некорректная московская дата акции: ${value}`);
  }

  const [, year, month, day, hours, minutes, seconds = '0'] = match;
  return (
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    ) - MOSCOW_OFFSET_MS
  );
};

export const formatMoscowDate = (value: string) => {
  const shifted = new Date(parseMoscowDateTime(value, 'start') + MOSCOW_OFFSET_MS);
  return `${shifted.getUTCDate()} ${MONTHS_GENITIVE[shifted.getUTCMonth()]} ${shifted.getUTCFullYear()}`;
};

type CampaignWindowT = {
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
};

export const isNewYearCampaignActive = (
  now = new Date(),
  campaign: CampaignWindowT = NEW_YEAR_CAMPAIGN,
) => {
  if (!campaign.enabled) return false;

  const time = now.getTime();

  if (campaign.startsAt && time < parseMoscowDateTime(campaign.startsAt, 'start')) {
    return false;
  }

  if (campaign.endsAt && time > parseMoscowDateTime(campaign.endsAt, 'end')) {
    return false;
  }

  return true;
};

const periodByDays = (days: ProPeriodDaysT): ProPeriodConfigT => {
  const period = PRO_PERIODS.find((item) => item.days === days);

  if (!period) {
    throw new Error(`Неизвестный период подписки: ${days}`);
  }

  return period;
};

const joinWithOr = (parts: string[]) => {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} или ${parts[parts.length - 1]}`;
};

export const campaignDiscountPeriods = () =>
  PRO_PERIODS.filter((period) => period.campaignPrice < period.regularPrice);

export const getProPeriodQuote = (
  days: ProPeriodDaysT,
  campaignActive: boolean,
): ProPeriodQuoteT => {
  const period = periodByDays(days);
  const price = campaignActive ? period.campaignPrice : period.regularPrice;
  const savingsRub = period.listPrice - price;
  const showDiscount = days !== 30 && savingsRub > 0;
  const discountPercent = showDiscount
    ? campaignActive
      ? period.campaignDiscountPercent
      : period.minimumDiscountPercent
    : 0;

  let discountNote: string | null = null;

  if (showDiscount && campaignActive) {
    discountNote =
      'В цене уже учтена новогодняя скидка. Стоимость следующего продления показывается при оплате.';
  } else if (showDiscount) {
    discountNote = 'Учтена скидка за продолжительность подписки.';
  }

  return {
    days,
    appPeriod: period.appPeriod,
    listPrice: period.listPrice,
    price,
    discountPercent,
    discountLabel: showDiscount ? `−${discountPercent}%` : null,
    savingsRub,
    equivalentPer30: days === 30 ? null : Math.round(price / (days / 30)),
    showDiscount,
    discountNote,
    renewalNote: `Подписка продлевается автоматически каждые ${days} дней, пока вы её не отмените.`,
  };
};

export const getCampaignScheduleLabel = () => {
  const { startsAt, endsAt } = NEW_YEAR_CAMPAIGN;

  if (startsAt && endsAt) {
    return `Акция действует с ${formatMoscowDate(startsAt)} по ${formatMoscowDate(endsAt)}`;
  }

  if (endsAt) return `Акция действует до ${formatMoscowDate(endsAt)}`;
  if (startsAt) return `Акция действует с ${formatMoscowDate(startsAt)}`;

  return null;
};

export const getDiscountExplanation = () =>
  'Проценты скидок указаны с округлением или в меньшую сторону.';

export const getCampaignSnapshot = (now = new Date()): CampaignSnapshotT => {
  const active = isNewYearCampaignActive(now);
  const savings = NEW_YEAR_CAMPAIGN.savingsUpToPercent;

  return {
    id: NEW_YEAR_CAMPAIGN.id,
    active,
    snow: active && NEW_YEAR_CAMPAIGN.festive.snow,
    decorations: active && NEW_YEAR_CAMPAIGN.festive.decorations,
    maxSavingsPercent: savings,
    scheduleLabel: active ? getCampaignScheduleLabel() : null,
    stripText: `Новогодняя акция: скидки до ${savings}% на подписку Про`,
    bannerKicker: 'В новый год с sovlium',
    bannerTitle: `Скидки до ${savings}% на подписку Про`,
  };
};

export const describeCurrentProPrices = (campaignActive: boolean) =>
  joinWithOr(
    PRO_PERIODS.map((period) => {
      const quote = getProPeriodQuote(period.days, campaignActive);
      return `${period.days} дней за ${formatRub(quote.price)}`;
    }),
  );

export const describeListPrices = () =>
  joinWithOr(
    PRO_PERIODS.filter((period) => period.days !== 30).map(
      (period) => `${period.days} дней — ${formatRub(period.listPrice)}`,
    ),
  );

export const subscriptionPeriodPhrase = joinWithOr(
  PRO_PERIODS.map((period) => `${period.days} дней`),
);

export const periodQueryPhrase = PRO_PERIODS.map(
  (period) => `period=${period.appPeriod} — ${period.days} дней`,
).join(', ');

export const getCampaignFaq = (campaignActive: boolean) => {
  if (!campaignActive) return [];

  const periods = joinWithOr(campaignDiscountPeriods().map((period) => `${period.days} дней`));

  return [
    {
      title: 'На какие периоды распространяется новогодняя скидка?',
      text: `Новогодняя скидка действует при оплате подписки Про на ${periods}. На 30 дней цена не меняется.`,
    },
    {
      title: 'Суммируются ли скидки?',
      text: `В карточке показана итоговая новогодняя цена. Она уже включает скидку за продолжительность и праздничное предложение. Проценты между собой не складываются: экономия считается от цены без скидок, ${formatRub(PRO_MONTHLY_PRICE)} за каждые 30 дней.`,
    },
    {
      title: 'Относительно какой стоимости рассчитывается экономия?',
      text: `От цены без скидок. Каждые 30 дней без скидки стоят ${formatRub(PRO_MONTHLY_PRICE)}, поэтому ${describeListPrices()}. Зачёркнутая сумма в карточке — это такая цена.`,
    },
    {
      title: 'Останутся ли подписки на 90 и 180 дней после акции?',
      text: 'Да. Периоды 90 и 180 дней останутся и после новогодней акции. Пропадёт только праздничная цена, постоянная цена за эти периоды сохранится.',
    },
  ];
};

export const getPricesSeoDescription = (now = new Date()) => {
  const snapshot = getCampaignSnapshot(now);

  if (snapshot.active) {
    return `Бесплатный тариф и тариф Про для репетиторов. Подписка Про на ${subscriptionPeriodPhrase}. Скидки до ${snapshot.maxSavingsPercent}% на подписку Про.`;
  }

  const regularFromPercent = Math.min(
    ...PRO_PERIODS.map((period) => period.minimumDiscountPercent).filter((percent) => percent > 0),
  );

  return `Бесплатный тариф и тариф Про для репетиторов. Подписка Про на ${subscriptionPeriodPhrase}. Экономьте от ${regularFromPercent}% при оплате на длительный период.`;
};

export const getOfferSeoDescription = () =>
  `Условия оплаты тарифа Про за ${subscriptionPeriodPhrase}, предоставления доступа к сервису sovlium, отмены подписки и возврата.`;

export const getPaymentSeoDescription = () =>
  `Способы оплаты, периоды подписки ${subscriptionPeriodPhrase}, порядок предоставления доступа к тарифу sovlium, отмена подписки и возврат.`;

export { PRO_MONTHLY_PRICE, PRO_PERIODS, parseMoscowDateTime };
