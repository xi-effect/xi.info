'use client';

import { cn } from '@xipkg/utils';
import { motion, useReducedMotion } from 'motion/react';

import { SnowflakeMark } from './SnowflakeMark';

export type SnowflakeMotionT = 'bob' | 'sway' | 'spin' | 'drift' | 'wobble';

const animationFor = (kind: SnowflakeMotionT, rotate: number) => {
  if (kind === 'bob') return { y: [0, -7, 0], rotate: [rotate, rotate + 8, rotate] };
  if (kind === 'sway') {
    return { x: [0, 8, 0, -6, 0], rotate: [rotate, rotate - 10, rotate] };
  }
  if (kind === 'spin') return { rotate: [rotate, rotate + 360] };
  if (kind === 'drift') {
    return { x: [0, 12, -4, 0], y: [0, -5, 3, 0], rotate: [rotate, rotate + 14, rotate] };
  }
  return { rotate: [rotate - 12, rotate + 12, rotate - 12], scale: [1, 1.08, 1] };
};

const durationFor = (kind: SnowflakeMotionT) => {
  if (kind === 'bob') return 4.6;
  if (kind === 'sway') return 6.2;
  if (kind === 'spin') return 16;
  if (kind === 'drift') return 7.4;
  return 5.4;
};

export const FloatingSnowflake = ({
  index,
  tone = 'ink',
  motion: motionKind = 'bob',
  rotate = 0,
  delay = 0,
  className,
  style,
}: {
  index: number;
  tone?: 'ink' | 'light';
  motion?: SnowflakeMotionT;
  rotate?: number;
  delay?: number;
  className?: string;
  style?: { left?: string; top?: string };
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      className={cn('pointer-events-none inline-block', className)}
      style={style}
      initial={false}
      animate={reduceMotion ? { rotate } : animationFor(motionKind, rotate)}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: durationFor(motionKind),
              delay,
              repeat: Infinity,
              ease: motionKind === 'spin' ? 'linear' : 'easeInOut',
            }
      }
    >
      <SnowflakeMark index={index} tone={tone} className="size-full" />
    </motion.span>
  );
};
