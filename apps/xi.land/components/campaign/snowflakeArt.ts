export const SNOWFLAKE_SOURCES = Array.from(
  { length: 12 },
  (_, index) => `/assets/snowflakes/SnowflakeBundle-${String(index + 1).padStart(2, '0')}.svg`,
);

export const snowflakeSrc = (index: number) =>
  SNOWFLAKE_SOURCES[(index - 1 + SNOWFLAKE_SOURCES.length) % SNOWFLAKE_SOURCES.length];
