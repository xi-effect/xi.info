import { type ProAppPeriodT } from './pricing/config';

export const APP_URL = 'https://app.sovlium.ru';
export const LOGIN_URL = 'https://app.sovlium.ru/login';
export const SIGNUP_URL = 'https://app.sovlium.ru/signup';
export const SUPPORT_URL = 'https://support.sovlium.ru';

export type SubscribeProPeriodT = ProAppPeriodT;

/**
 * Оформление подписки Про живёт в приложении: лендинг только ведёт на него.
 * `period` — значение OpenAPI `SubscriptionPeriod`. Акционную стоимость приложение
 * определяет само, поэтому `*_discounted` в ссылку не попадают.
 */
export const getSubscribeProUrl = (period: SubscribeProPeriodT = 'monthly') => {
  const url = new URL(APP_URL);
  url.searchParams.set('profile', 'subscription');
  url.searchParams.set('period', period);
  return url.toString();
};

export const SUBSCRIBE_PRO_URL = getSubscribeProUrl('monthly');
export const SUBSCRIBE_PRO_YEARLY_URL = getSubscribeProUrl('yearly');
