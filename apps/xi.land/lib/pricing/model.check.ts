import assert from 'node:assert/strict';

import { getProPeriodQuote, isNewYearCampaignActive } from './model';

const promo = true;
const regular = false;

const quote = (days: 30 | 90 | 180 | 360, campaignActive: boolean) =>
  getProPeriodQuote(days, campaignActive);

const promo90 = quote(90, promo);
const promo180 = quote(180, promo);
const promo360 = quote(360, promo);
const promo30 = quote(30, promo);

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
assert.notEqual(promo90.discountPercent, 17 + 27);

const regular90 = quote(90, regular);
const regular180 = quote(180, regular);
const regular360 = quote(360, regular);

assert.deepEqual(
  [regular90.price, regular90.savingsRub, regular90.discountPercent, regular90.equivalentPer30],
  [3747, 750, 17, 1249],
);
assert.deepEqual(
  [regular180.price, regular180.savingsRub, regular180.discountPercent, regular180.equivalentPer30],
  [7495, 1499, 17, 1249],
);
assert.deepEqual(
  [regular360.price, regular360.savingsRub, regular360.discountPercent, regular360.equivalentPer30],
  [14990, 2998, 17, 1249],
);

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

console.log('pricing checks passed');
