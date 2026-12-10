import { PRO_PERIODS } from 'lib/pricing/config';
import { formatRub } from 'lib/pricing/model';

export const ProPeriodTerms = () => (
  <ul className="mb-4 list-disc space-y-2 pl-6">
    {PRO_PERIODS.map((period) => (
      <li key={period.days} className="leading-relaxed text-gray-700">
        <strong className="font-semibold text-gray-900">{period.days} дней</strong> — стоимость{' '}
        {formatRub(period.regularPrice)}, автоматическое продление каждые {period.days} дней.
      </li>
    ))}
  </ul>
);
