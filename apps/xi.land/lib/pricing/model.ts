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
  additionalDiscountUpToPercent: number;
  scheduleLabel: string | null;
  stripText: string;
  bannerKicker: string;
  bannerTitle: string;
  bannerText: string;
};

export const formatRub = (price: number) => {
  const grouped = String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${grouped}\u00A0₽`;
};

export const formatRubPlain = (price: number) => formatRub(price).replaceAll('\u00A0', ' ');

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

const totalDiscountPercent = (listPrice: number, price: number) => {
  if (listPrice <= 0 || price >= listPrice) return 0;
  return Math.round(((listPrice - price) / listPrice) * 100);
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

  let discountNote: string | null = null;

  if (showDiscount && campaignActive) {
    discountNote =
      'Учтены скидка за оплату нескольких месяцев и дополнительная новогодняя скидка. Цена следующего продления показывается при оплате.';
  } else if (showDiscount) {
    discountNote = 'Учтена скидка за оплату нескольких месяцев.';
  }

  return {
    days,
    appPeriod: period.appPeriod,
    listPrice: period.listPrice,
    price,
    discountPercent: totalDiscountPercent(period.listPrice, price),
    savingsRub,
    equivalentPer30: days === 30 ? null : Math.round(price / (days / 30)),
    showDiscount,
    discountNote,
    renewalNote: `Подписка продлевается автоматически каждые ${days} дней, пока вы её не отмените.`,
  };
};

const maxSavingsPercent = (campaignActive: boolean) =>
  Math.max(
    ...PRO_PERIODS.map((period) => getProPeriodQuote(period.days, campaignActive).discountPercent),
  );

export const getCampaignScheduleLabel = () => {
  const { startsAt, endsAt } = NEW_YEAR_CAMPAIGN;

  if (startsAt && endsAt) {
    return `Акция действует с ${formatMoscowDate(startsAt)} по ${formatMoscowDate(endsAt)}.`;
  }

  if (endsAt) return `Акция действует до ${formatMoscowDate(endsAt)}.`;
  if (startsAt) return `Акция действует с ${formatMoscowDate(startsAt)}.`;

  return null;
};

export const getCampaignSnapshot = (now = new Date()): CampaignSnapshotT => {
  const active = isNewYearCampaignActive(now);
  const savings = maxSavingsPercent(active);

  return {
    id: NEW_YEAR_CAMPAIGN.id,
    active,
    snow: active && NEW_YEAR_CAMPAIGN.festive.snow,
    decorations: active && NEW_YEAR_CAMPAIGN.festive.decorations,
    maxSavingsPercent: savings,
    additionalDiscountUpToPercent: NEW_YEAR_CAMPAIGN.additionalDiscountUpToPercent,
    scheduleLabel: active ? getCampaignScheduleLabel() : null,
    stripText: `Новогодняя акция: экономьте до ${savings}% на подписке Про`,
    bannerKicker: 'В новый год с sovlium',
    bannerTitle: `Экономьте до ${savings}% на подписке Про`,
    bannerText: `Дополнительная новогодняя скидка до\u00A0${NEW_YEAR_CAMPAIGN.additionalDiscountUpToPercent}%\nпри оплате от\u00A090\u00A0дней. Скидки суммируются.`,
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

export const regularProPricePhrase = joinWithOr(
  PRO_PERIODS.map((period) => `${formatRub(period.regularPrice)} за ${period.days} дней`),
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
      text: `Дополнительная новогодняя скидка действует при оплате подписки Про на ${periods}. На 30 дней она не распространяется.`,
    },
    {
      title: 'Суммируются ли скидки?',
      text: `Да. Скидка за оплату нескольких месяцев и новогодняя скидка действуют вместе, в карточке сразу показана итоговая цена. Проценты между собой не складываются: экономия считается от цены без скидок, ${formatRub(PRO_MONTHLY_PRICE)} за каждые 30 дней.`,
    },
    {
      title: 'Относительно какой стоимости рассчитывается экономия?',
      text: `От цены без скидок. Каждые 30 дней без скидки стоят ${formatRub(PRO_MONTHLY_PRICE)}, поэтому ${describeListPrices()}. Зачёркнутая сумма в карточке — это такая цена.`,
    },
    {
      title: 'Останутся ли подписки на 90 и 180 дней после акции?',
      text: 'Да. Периоды 90 и 180 дней останутся и после новогодней акции. Пропадёт только дополнительная праздничная скидка, постоянная цена за эти периоды сохранится.',
    },
  ];
};

export const getPricesSeoDescription = (now = new Date()) => {
  const snapshot = getCampaignSnapshot(now);

  if (snapshot.active) {
    return `Бесплатный тариф и тариф Про для репетиторов. Подписка Про на ${subscriptionPeriodPhrase}. Новогодняя скидка: экономия до ${snapshot.maxSavingsPercent}% при оплате от 90 дней.`;
  }

  return `Бесплатный тариф и тариф Про для репетиторов. Подписка Про на ${subscriptionPeriodPhrase}. При оплате на несколько месяцев цена ниже, чем ${formatRubPlain(PRO_MONTHLY_PRICE)} каждые 30 дней.`;
};

export const getOfferSeoDescription = () =>
  `Условия оплаты тарифа Про за ${subscriptionPeriodPhrase}, предоставления доступа к сервису sovlium, отмены подписки и возврата.`;

export const getPaymentSeoDescription = () =>
  `Способы оплаты, периоды подписки ${subscriptionPeriodPhrase}, порядок предоставления доступа к тарифу sovlium, отмена подписки и возврат.`;

export { PRO_MONTHLY_PRICE, PRO_PERIODS, parseMoscowDateTime };
