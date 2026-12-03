'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@xipkg/utils';

type AppWindowProps = {
  title: string;
  children: ReactNode;
  className?: string;
  chrome?: 'light' | 'dark';
};

export const AppWindow = ({ title, children, className, chrome = 'light' }: AppWindowProps) => {
  const dark = chrome === 'dark';

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[22px] shadow-[0_24px_70px_rgba(15,15,17,0.14)] ring-1',
        dark ? 'bg-[#1e1f22] ring-white/10' : 'bg-gray-0 ring-gray-10',
        className,
      )}
    >
      <div
        className={cn(
          'flex h-11 items-center gap-2 px-4',
          dark ? 'border-b border-white/10' : 'border-b border-gray-10',
        )}
      >
        <span className={cn('size-2.5 rounded-full', dark ? 'bg-white/20' : 'bg-gray-20')} />
        <span className={cn('size-2.5 rounded-full', dark ? 'bg-white/20' : 'bg-gray-20')} />
        <span className={cn('size-2.5 rounded-full', dark ? 'bg-white/20' : 'bg-gray-20')} />
        <span
          className={cn(
            'ml-2 truncate font-manrope text-xs',
            dark ? 'text-white/70' : 'text-gray-50',
          )}
        >
          {title}
        </span>
      </div>
      {children}
    </div>
  );
};

const Shot = ({
  src,
  alt,
  className,
  imageClassName = 'object-cover',
}: {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}) => (
  <div className={cn('relative w-full', className)}>
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 1024px) 100vw, 640px"
      className={imageClassName}
    />
  </div>
);

export const HeroStage = () => (
  <div className="relative mx-auto w-full max-w-[640px] pb-16 pl-3 sm:pl-8 lg:mx-0 lg:max-w-none">
    <AppWindow title="sovlium" className="relative z-10">
      <Shot
        src="/assets/main/Messages/messages-dashboard.webp"
        alt="Материалы, доход и напоминание о занятии в sovlium"
        className="aspect-[16/11]"
      />
    </AppWindow>
    <AppWindow
      title="Звонок"
      chrome="dark"
      className="absolute -bottom-8 -left-2 z-20 w-[46%] min-w-[180px] max-w-[250px] sm:-left-6"
    >
      <Shot
        src="/assets/main/Features/main-features-raise-hand.webp"
        alt="Видео ученика и репетитора в окне звонка"
        className="aspect-[4/3] bg-[#1e1f22]"
        imageClassName="object-cover object-[8%_42%]"
      />
    </AppWindow>
    <Image
      src="/assets/main/Hero/main-hero-lesson-card.webp"
      alt="Карточка занятия: математика, 15:45–16:30"
      width={280}
      height={120}
      className="absolute -right-1 top-8 z-20 hidden w-[42%] max-w-[220px] drop-shadow-[0_16px_40px_rgba(15,15,17,0.16)] sm:block"
    />
  </div>
);

export const LessonStage = () => (
  <AppWindow title="sovlium — доска" className="w-full">
    <Shot
      src="/assets/main/Features/main-features-frames.webp"
      alt="Онлайн-доска sovlium с материалами урока"
      className="aspect-[16/10] bg-gray-0"
    />
  </AppWindow>
);

export const CallStage = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-[28px] bg-[#ece7f8] p-4 sm:p-8">
      <AppWindow title="Презентация" className="ml-auto w-[86%] opacity-80">
        <Shot
          src="/assets/main/Features/main-features-pdf.webp"
          alt="Материал, который можно показать с компьютера во время занятия"
          className="aspect-[16/9]"
        />
      </AppWindow>
      <motion.div
        className="absolute bottom-6 left-4 w-[58%] min-w-[190px] max-w-[280px] sm:left-8"
        animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
        transition={reduceMotion ? undefined : { duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <AppWindow title="Звонок · поверх окон" chrome="dark">
          <Shot
            src="/assets/main/Features/main-features-raise-hand.webp"
            alt="Плавающее окно видеозвонка sovlium"
            className="aspect-[5/4] bg-[#1e1f22]"
            imageClassName="object-cover object-[8%_42%]"
          />
        </AppWindow>
      </motion.div>
    </div>
  );
};

export const RemoteStage = () => (
  <div className="relative">
    <AppWindow title="sovlium — экран репетитора" className="w-full">
      <Shot
        src="/assets/main/Features/main-features-frames.webp"
        alt="Экран, который репетитор показывает ученику во время занятия"
        className="aspect-[16/10]"
      />
    </AppWindow>
    <div
      className="absolute bottom-5 left-1/2 flex w-[min(100%-2rem,440px)] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-[#111318] px-4 py-3 text-gray-0 shadow-lg"
      aria-hidden
    >
      <span className="inline-flex min-w-0 items-center gap-2 font-manrope text-sm">
        <span className="size-2 shrink-0 rounded-full bg-[#3dd68c]" />
        <span className="truncate">Управляет: ученик</span>
      </span>
      <span className="shrink-0 rounded-[10px] bg-[#e5484d] px-3 py-2 text-sm font-semibold text-white">
        Забрать управление
      </span>
    </div>
  </div>
);

export const ShareStage = () => (
  <div className="relative">
    <AppWindow title="Документ" className="w-full">
      <Shot
        src="/assets/main/Features/main-features-frames.webp"
        alt="Материал урока, который репетитор показывает со своего компьютера"
        className="aspect-[16/10]"
      />
    </AppWindow>
    <div
      className="absolute left-1/2 top-5 flex w-[min(100%-2rem,420px)] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-[#111318] px-4 py-3 text-gray-0 shadow-lg"
      aria-hidden
    >
      <span className="font-manrope text-sm">Вы демонстрируете экран</span>
      <span className="rounded-[10px] bg-[#e5484d] px-3 py-2 text-sm font-semibold text-white">
        Остановить
      </span>
    </div>
  </div>
);
