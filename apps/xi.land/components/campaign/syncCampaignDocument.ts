import { PRO_PERIODS } from 'lib/pricing/config';
import {
  getPricesSeoDescription,
  getProPeriodQuote,
  type CampaignSnapshotT,
} from 'lib/pricing/model';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Подменяет запечённые при сборке цены и описание актуальными на момент открытия страницы. */
export const syncCampaignDocument = (snapshot: CampaignSnapshotT) => {
  const quotes = PRO_PERIODS.map((period) => getProPeriodQuote(period.days, snapshot.active));
  const priceByName = new Map(
    quotes.map((quote) => [`Про, ${quote.days} дней`, String(quote.price)]),
  );
  const highPrice = String(Math.max(...quotes.map((quote) => quote.price)));
  const description = getPricesSeoDescription();

  if (window.location.pathname === '/prices') {
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document
      .querySelector('meta[name="twitter:description"]')
      ?.setAttribute('content', description);
  }

  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    if (!script.textContent) return;

    try {
      const data: unknown = JSON.parse(script.textContent);
      let changed = false;

      const visit = (node: unknown) => {
        if (Array.isArray(node)) {
          node.forEach(visit);
          return;
        }

        if (!isRecord(node)) return;

        if (node['@type'] === 'Offer' && typeof node.name === 'string') {
          const price = priceByName.get(node.name);

          if (price && node.price !== price) {
            node.price = price;
            changed = true;
          }
        }

        if (node['@type'] === 'AggregateOffer' && node.highPrice !== highPrice) {
          node.highPrice = highPrice;
          changed = true;
        }

        if (
          node['@type'] === 'WebPage' &&
          window.location.pathname === '/prices' &&
          node.description !== description
        ) {
          node.description = description;
          changed = true;
        }

        Object.values(node).forEach(visit);
      };

      visit(data);

      if (changed) script.textContent = JSON.stringify(data);
    } catch {
      return;
    }
  });
};
