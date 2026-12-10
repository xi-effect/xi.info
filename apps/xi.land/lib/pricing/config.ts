/**
 * Единый источник стоимости подписки Про и новогодней акции.
 * Компоненты лендинга берут цены и тексты отсюда, а не хранят свои копии.
 *
 * Чтобы выключить акцию, не меняя компоненты: `enabled: false`.
 * Даты — по Москве, без суффикса часового пояса.
 * Дата без времени: начало дня для `startsAt`, конец дня для `endsAt`.
 * `null` — эта граница не задана.
 *
 * Акция действует до конца 14 января 2027 по Москве.
 * Пока `enabled` истинно и обе даты пустые, акция считается включённой.
 */

export const PRO_PERIOD_DAYS = [30, 90, 180, 360] as const;

export type ProPeriodDaysT = (typeof PRO_PERIOD_DAYS)[number];

/** Значение `period` в ссылке на приложение. `month` и `year` понимает текущий checkout. */
export type ProAppPeriodT = 'month' | '90' | '180' | 'year';

export type ProPeriodConfigT = {
  days: ProPeriodDaysT;
  appPeriod: ProAppPeriodT;
  /** Цена без скидок: последовательная оплата по 1 499 ₽ за 30 дней. */
  listPrice: number;
  /** Постоянная цена после завершения акции. */
  regularPrice: number;
  /** Фиксированная акционная цена. Для 30 дней совпадает с постоянной. */
  campaignPrice: number;
};

export const PRO_PERIODS: readonly ProPeriodConfigT[] = [
  { days: 30, appPeriod: 'month', listPrice: 1499, regularPrice: 1499, campaignPrice: 1499 },
  { days: 90, appPeriod: '90', listPrice: 4497, regularPrice: 3747, campaignPrice: 2790 },
  { days: 180, appPeriod: '180', listPrice: 8994, regularPrice: 7495, campaignPrice: 5490 },
  { days: 360, appPeriod: 'year', listPrice: 17988, regularPrice: 14990, campaignPrice: 10990 },
];

export const PRO_MONTHLY_PRICE = PRO_PERIODS[0].regularPrice;

export const NEW_YEAR_CAMPAIGN = {
  id: 'new-year-2027',
  enabled: true,
  startsAt: null as string | null,
  endsAt: '2027-01-14',
  /**
   * Формулировка дополнительной скидки. Не складывать с постоянной скидкой:
   * в карточке показывается общая экономия от цены без скидок.
   */
  additionalDiscountUpToPercent: 27,
  festive: {
    snow: true,
    decorations: true,
  },
} as const;
