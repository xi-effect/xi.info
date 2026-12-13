'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { cn } from '@xipkg/utils';
import { useMediaQuery } from '@xipkg/utils';
import { Button } from '@xipkg/button';
import { ArrowRight } from '@xipkg/icons';
import { APP_URL } from '../lib/app_urls';
import { useCampaign } from './campaign/CampaignProvider';
import { PromoStrip } from './campaign/PromoStrip';
import { MobileNavigation, Navigation } from './navigation';

const HIDE_AFTER_DOWN = 80; // прячем хедер, если прокрутили вниз дальше 80 px
const SHOW_DELAY_UP = 200; // показываем только после 100 px подъёма

export const Header = () => {
  const [isShowHeader, setIsShowHeader] = useState(true);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const pathname = usePathname();
  const campaign = useCampaign();
  const showPromoStrip = campaign.active && pathname !== '/prices';

  const lastScrollY = useRef(0); // последний Y
  const scrollUpDistance = useRef(0); // сколько подряд проскроллили вверх

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;

      // Если мы в самом начале страницы (от 0 до 16px), обязательно показываем хедер
      if (y <= 16) {
        setIsShowHeader(true);
        scrollUpDistance.current = 0;
        lastScrollY.current = y;
        return;
      }

      if (y > lastScrollY.current) {
        /* === ДВИЖЕМСЯ ВНИЗ === */
        scrollUpDistance.current = 0; // обнуляем подъём
        if (!isShowHeader && y < HIDE_AFTER_DOWN) {
          // уже наверху страницы — вернём хедер
          setIsShowHeader(true);
        } else if (y > HIDE_AFTER_DOWN) {
          setIsShowHeader(false); // прячем
        }
      } else if (y < lastScrollY.current) {
        /* === ДВИЖЕМСЯ ВВЕРХ === */
        scrollUpDistance.current += lastScrollY.current - y;

        if (!isShowHeader && scrollUpDistance.current >= SHOW_DELAY_UP) {
          setIsShowHeader(true); // поднимулись ≥100 px — показываем
        }
        // если хедер уже виден, нам не нужно копить расстояние
      }

      lastScrollY.current = y;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isShowHeader]);

  return (
    <>
      {showPromoStrip ? <div aria-hidden className="h-14 md:h-10" /> : null}
      <header
        className={cn(
          'fixed top-0 z-40 w-full bg-transparent transition-all duration-700 ease-in-out',
          isShowHeader ? 'translate-y-0' : '-translate-y-full',
        )}
      >
        {showPromoStrip ? <PromoStrip campaign={campaign} /> : null}
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 pt-3 md:px-6 md:pt-4">
          <div
            data-theme="white"
            className={cn(
              'rounded-[20px] bg-gray-0 p-4 shadow-[0_8px_32px_rgba(15,15,17,0.06)] ring-1 ring-gray-10/70 dark:bg-gray-90 dark:ring-gray-20/80 md:p-5',
            )}
          >
            <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-3 md:gap-6">
              <div className="flex min-w-0 items-center gap-1.5">
                {isDesktop ? (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="flex h-12 shrink-0 items-center"
                  >
                    <Link href="/" className="relative inline-flex h-12 w-40 items-center">
                      <Image
                        src="/logoforwhite.svg"
                        alt="Sovlium"
                        width={216}
                        height={48}
                        className="block h-auto max-h-12 w-auto max-w-[160px] transition-opacity duration-500 ease-in-out"
                      />
                    </Link>
                  </motion.div>
                ) : (
                  <div className="flex h-12 shrink-0 items-center">
                    <Link href="/" className="relative inline-flex h-12 w-40 items-center">
                      <Image
                        src="/logoforwhite.svg"
                        alt="Sovlium"
                        width={216}
                        height={48}
                        className="block h-auto max-h-12 w-auto max-w-[160px] transition-opacity duration-500 ease-in-out"
                      />
                    </Link>
                  </div>
                )}
              </div>

              <div className="hidden min-h-0 flex-1 items-center justify-center md:flex">
                <Navigation />
              </div>

              <div className="flex shrink-0 items-center justify-end gap-3">
                <Button
                  asChild
                  variant="secondary"
                  className="min-w-[96px] hidden rounded-xl border-0 bg-brand-0 px-4 py-2.5 text-sm text-brand-100 hover:text-gray-0 hover:bg-brand-60 md:inline-flex lg:text-m-base"
                >
                  <Link href={APP_URL}>Войти</Link>
                </Button>
                <Button
                  asChild
                  variant="primary"
                  className="hidden rounded-xl border-0 px-4 py-2.5 text-sm md:inline-flex lg:text-m-base"
                >
                  <Link
                    href="https://app.sovlium.ru/signup"
                    className="flex items-center justify-center gap-2"
                  >
                    Зарегистрироваться
                    <ArrowRight className="size-4 shrink-0 fill-gray-0" aria-hidden />
                  </Link>
                </Button>
                <MobileNavigation />
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
