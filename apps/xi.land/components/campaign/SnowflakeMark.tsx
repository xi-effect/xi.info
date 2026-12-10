import { cn } from '@xipkg/utils';

import { snowflakeSvg } from './snowflakeArt';

export const SnowflakeMark = ({
  shape,
  color,
  className,
}: {
  shape: number;
  color: 'blue' | 'lilac' | 'white' | 'ice';
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn('inline-block [&>svg]:h-full [&>svg]:w-full', className)}
    dangerouslySetInnerHTML={{ __html: snowflakeSvg(shape, color) }}
  />
);
