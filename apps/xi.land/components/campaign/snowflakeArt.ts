const palette = {
  blue: '#4554C9',
  lilac: '#7A68D6',
  white: '#FFFFFF',
  ice: '#D5E2FF',
} as const;

type SnowflakeColorT = keyof typeof palette;

const snowflake = (color: string, arm: string) => {
  const arms = [0, 60, 120, 180, 240, 300]
    .map((deg) => `<g transform="rotate(${deg} 32 32)">${arm}</g>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${arms}<circle cx="32" cy="32" r="2.6" fill="${color}" stroke="none"/></svg>`;
};

const shapes = [
  (color: string) =>
    snowflake(
      color,
      `<line x1="32" y1="32" x2="32" y2="6"/>
       <line x1="32" y1="15" x2="24" y2="9"/>
       <line x1="32" y1="15" x2="40" y2="9"/>
       <line x1="32" y1="23" x2="26.5" y2="18"/>
       <line x1="32" y1="23" x2="37.5" y2="18"/>
       <circle cx="32" cy="6" r="2.3" fill="${color}" stroke="none"/>`,
    ),
  (color: string) =>
    snowflake(
      color,
      `<line x1="32" y1="30" x2="32" y2="8"/>
       <circle cx="32" cy="8" r="2.8" fill="${color}" stroke="none"/>
       <circle cx="32" cy="18" r="1.8" fill="${color}" stroke="none"/>
       <circle cx="25.5" cy="14" r="1.7" fill="${color}" stroke="none"/>
       <circle cx="38.5" cy="14" r="1.7" fill="${color}" stroke="none"/>
       <circle cx="27.5" cy="22" r="1.35" fill="${color}" stroke="none"/>
       <circle cx="36.5" cy="22" r="1.35" fill="${color}" stroke="none"/>`,
    ),
  (color: string) =>
    snowflake(
      color,
      `<line x1="32" y1="32" x2="32" y2="5"/>
       <line x1="32" y1="13" x2="25" y2="8"/>
       <line x1="32" y1="13" x2="39" y2="8"/>
       <line x1="32" y1="21" x2="26" y2="16.5"/>
       <line x1="32" y1="21" x2="38" y2="16.5"/>
       <line x1="32" y1="28" x2="28" y2="24.5"/>
       <line x1="32" y1="28" x2="36" y2="24.5"/>`,
    ),
  (color: string) =>
    snowflake(
      color,
      `<line x1="32" y1="32" x2="32" y2="9"/>
       <path d="M32 5.5 35.2 10 32 14.5 28.8 10Z" fill="${color}" stroke="none"/>
       <line x1="32" y1="19" x2="25" y2="14.5"/>
       <line x1="32" y1="19" x2="39" y2="14.5"/>
       <line x1="32" y1="26" x2="27.5" y2="22.5"/>
       <line x1="32" y1="26" x2="36.5" y2="22.5"/>`,
    ),
] as const;

export const snowflakeSvg = (shape: number, color: SnowflakeColorT) =>
  shapes[shape % shapes.length](palette[color]);

const fallingColors: SnowflakeColorT[] = ['blue', 'lilac', 'blue', 'lilac', 'ice', 'white'];

export const fallingSnowflakeMarkup = fallingColors.flatMap((color) =>
  shapes.map((_, shape) => snowflakeSvg(shape, color)),
);
