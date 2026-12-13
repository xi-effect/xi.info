const METRIKA_ID = 103653512;

export type AnalyticsParamsT = Record<string, string | number | boolean>;

type YandexMetrikaT = (
  counterId: number,
  method: 'reachGoal',
  goal: string,
  params?: AnalyticsParamsT,
) => void;

export const trackMetrikaGoal = (goal: string, params?: AnalyticsParamsT) => {
  if (typeof window === 'undefined') return;

  const ym = (window as Window & { ym?: YandexMetrikaT }).ym;
  if (typeof ym !== 'function') return;

  ym(METRIKA_ID, 'reachGoal', goal, params);
};
