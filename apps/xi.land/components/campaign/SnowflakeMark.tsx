import { cn } from '@xipkg/utils';

import { snowflakeSrc } from './snowflakeArt';

export const SnowflakeMark = ({
  index,
  tone = 'ink',
  className,
}: {
  index: number;
  tone?: 'ink' | 'light';
  className?: string;
}) => (
  <img
    alt=""
    src={snowflakeSrc(index)}
    draggable={false}
    className={cn(
      'pointer-events-none select-none',
      tone === 'light' && 'brightness-0 invert',
      className,
    )}
  />
);
