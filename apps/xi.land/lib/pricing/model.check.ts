import assert from 'node:assert/strict';

import { NEW_YEAR_CAMPAIGN, PRO_PERIODS } from './config';
import { getSubscribeProUrl } from '../app_urls';
import {
  getCampaignSnapshot,
  getDiscountExplanation,
  getPricesSeoDescription,
  getProPeriodQuote,
  isNewYearCampaignActive,
} from './model';

const promo = true;
const regular = false;

const quote = (days: 30 | 90 | 180 | 360, campaignActive: boolean) =>
  getProPeriodQuote(days, campaignActive);

const promo90 = quote(90, promo);
const promo180 = quote(180, promo);
const promo360 = quote(360, promo);
const promo30 = quote(30, promo);

assert.deepEqual(
  PRO_PERIODS.map((period) => [period.days, period.appPeriod]),
  [
    [30, 'monthly'],
    [90, 'quarterly'],
    [180, 'semiyearly'],
    [360, 'yearly'],
  ],
);
assert.equal(
  getSubscribeProUrl('quarterly'),
  'https://app.sovlium.ru/?profile=subscription&period=quarterly',
);
assert.doesNotMatch(getSubscribeProUrl('yearly'), /discounted|period=year$/);

assert.equal(promo30.price, 1499);
assert.equal(promo30.showDiscount, false);
assert.equal(promo30.discountPercent, 0);
assert.equal(promo30.equivalentPer30, null);

assert.deepEqual(
  [
    promo90.listPrice,
    promo90.price,
    promo90.savingsRub,
    promo90.discountPercent,
    promo90.equivalentPer30,
  ],
  [4497, 2790, 1707, 38, 930],
);
assert.equal(promo90.discountLabel, '−38%');
assert.deepEqual(
  [
    promo180.listPrice,
    promo180.price,
    promo180.savingsRub,
    promo180.discountPercent,
    promo180.equivalentPer30,
  ],
  [8994, 5490, 3504, 39, 915],
);
assert.deepEqual(
  [
    promo360.listPrice,
    promo360.price,
    promo360.savingsRub,
    promo360.discountPercent,
    promo360.equivalentPer30,
  ],
  [17988, 10990, 6998, 39, 916],
);

assert.equal(promo90.discountPercent, 38);
assert.equal(promo180.discountLabel, '−39%');
assert.equal(promo360.discountLabel, '−39%');
assert.equal(NEW_YEAR_CAMPAIGN.savingsUpToPercent, 39);

const regular90 = quote(90, regular);
const regular180 = quote(180, regular);
const regular360 = quote(360, regular);

assert.deepEqual(
  [regular90.price, regular90.savingsRub, regular90.discountPercent, regular90.equivalentPer30],
  [3990, 507, 10, 1330],
);
assert.equal(regular90.discountLabel, '−10%');
assert.deepEqual(
  [regular180.price, regular180.savingsRub, regular180.discountPercent, regular180.equivalentPer30],
  [7590, 1404, 15, 1265],
);
assert.equal(regular180.discountLabel, '−15%');
assert.deepEqual(
  [regular360.price, regular360.savingsRub, regular360.discountPercent, regular360.equivalentPer30],
  [13990, 3998, 20, 1166],
);
assert.equal(regular360.discountLabel, '−20%');
assert.ok(regular90.discountPercent < Math.round(((4497 - 3990) / 4497) * 100));

assert.match(promo360.discountNote ?? '', /новогодняя скидка/);
assert.doesNotMatch(regular360.discountNote ?? '', /новогод/);
assert.equal(regular30Safe().discountNote, null);

function regular30Safe() {
  return quote(30, regular);
}

const window = {
  enabled: true,
  startsAt: '2026-12-20T00:00:00',
  endsAt: '2027-01-15',
};

assert.equal(isNewYearCampaignActive(new Date('2026-12-19T20:59:59.000Z'), window), false);
assert.equal(isNewYearCampaignActive(new Date('2026-12-19T21:00:00.000Z'), window), true);
assert.equal(isNewYearCampaignActive(new Date('2027-01-15T20:59:59.000Z'), window), true);
assert.equal(isNewYearCampaignActive(new Date('2027-01-15T21:00:00.000Z'), window), false);
assert.equal(
  isNewYearCampaignActive(new Date('2026-12-25T12:00:00.000Z'), { ...window, enabled: false }),
  false,
);

/** Живое окно: весь день 14 января 2027 по Москве, с 15 января 00:00 акция выключена. */
const endOfPromoMsk = new Date('2027-01-14T20:59:59.000Z');
const afterPromoMsk = new Date('2027-01-14T21:00:00.000Z');

assert.equal(NEW_YEAR_CAMPAIGN.endsAt, '2027-01-14');
assert.equal(NEW_YEAR_CAMPAIGN.startsAt, null);
assert.equal(isNewYearCampaignActive(endOfPromoMsk), true);
assert.equal(isNewYearCampaignActive(afterPromoMsk), false);

const duringLive = getCampaignSnapshot(endOfPromoMsk);
const afterLive = getCampaignSnapshot(afterPromoMsk);

assert.equal(duringLive.active, true);
assert.equal(duringLive.snow, true);
assert.equal(duringLive.decorations, true);
assert.equal(getProPeriodQuote(90, duringLive.active).price, 2790);
assert.equal(getProPeriodQuote(360, duringLive.active).price, 10990);

assert.equal(afterLive.active, false);
assert.equal(afterLive.snow, false);
assert.equal(afterLive.decorations, false);
assert.equal(afterLive.scheduleLabel, null);
assert.equal(getProPeriodQuote(30, afterLive.active).price, 1499);
assert.equal(getProPeriodQuote(90, afterLive.active).price, 3990);
assert.equal(getProPeriodQuote(180, afterLive.active).price, 7590);
assert.equal(getProPeriodQuote(360, afterLive.active).price, 13990);
assert.equal(getProPeriodQuote(360, afterLive.active).discountPercent, 20);
assert.equal(duringLive.bannerTitle, 'Скидки до 39% на подписку Про');
assert.equal(duringLive.bannerKicker, 'В новый год с sovlium');
assert.doesNotMatch(duringLive.stripText, /около|примерно|27/);
assert.match(duringLive.stripText, /скидки до 39%/);
assert.equal(
  getDiscountExplanation(),
  'Проценты скидок указаны с округлением или в меньшую сторону.',
);
assert.match(getPricesSeoDescription(endOfPromoMsk), /Скидки до 39%/);
assert.match(
  getPricesSeoDescription(afterPromoMsk),
  /Экономьте от 10% при оплате на длительный период/,
);
assert.doesNotMatch(getPricesSeoDescription(endOfPromoMsk), /около|примерно/);

console.log('pricing checks passed');
