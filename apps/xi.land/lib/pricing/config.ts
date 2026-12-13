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

/**
 * Значение `period` из OpenAPI `SubscriptionPeriod`.
 * Акционные `*_discounted` сюда не входят: стоимость выбирает приложение.
 */
export type ProAppPeriodT = 'monthly' | 'quarterly' | 'semiyearly' | 'yearly';

export type ProPeriodConfigT = {
  days: ProPeriodDaysT;
  appPeriod: ProAppPeriodT;
  /** Цена без скидок: последовательная оплата по 1 499 ₽ за 30 дней. */
  listPrice: number;
  /** Постоянная цена после завершения акции. Не выводится из процента скидки. */
  regularPrice: number;
  /** Фиксированная акционная цена. Для 30 дней совпадает с постоянной. */
  campaignPrice: number;
  /**
   * Постоянная скидка в карточке после акции. Может быть меньше фактической.
   * Не используется для расчёта цены.
   */
  minimumDiscountPercent: number;
  /** Скидка в карточке во время акции. Не используется для расчёта цены. */
  campaignDiscountPercent: number;
};

export const PRO_PERIODS: readonly ProPeriodConfigT[] = [
  {
    days: 30,
    appPeriod: 'monthly',
    listPrice: 1499,
    regularPrice: 1499,
    campaignPrice: 1499,
    minimumDiscountPercent: 0,
    campaignDiscountPercent: 0,
  },
  {
    days: 90,
    appPeriod: 'quarterly',
    listPrice: 4497,
    regularPrice: 3990,
    campaignPrice: 2790,
    minimumDiscountPercent: 10,
    campaignDiscountPercent: 38,
  },
  {
    days: 180,
    appPeriod: 'semiyearly',
    listPrice: 8994,
    regularPrice: 7590,
    campaignPrice: 5490,
    minimumDiscountPercent: 15,
    campaignDiscountPercent: 39,
  },
  {
    days: 360,
    appPeriod: 'yearly',
    listPrice: 17988,
    regularPrice: 13990,
    campaignPrice: 10990,
    minimumDiscountPercent: 20,
    campaignDiscountPercent: 39,
  },
];

export const PRO_MONTHLY_PRICE = PRO_PERIODS[0].regularPrice;

export const NEW_YEAR_CAMPAIGN = {
  id: 'new-year-2027',
  enabled: true,
  startsAt: null as string | null,
  endsAt: '2027-01-14',
  /** Верхняя граница в формулировке «скидки до N%». Цену из неё не считают. */
  savingsUpToPercent: 39,
  festive: {
    snow: true,
    decorations: true,
  },
} as const;
