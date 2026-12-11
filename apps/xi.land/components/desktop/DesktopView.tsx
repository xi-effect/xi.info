'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';

import { APP_URL } from 'lib/app_urls';

import {
  DESKTOP_COPY,
  DESKTOP_DISTRIBUTION,
  DESKTOP_REQUIREMENTS,
  DESKTOP_REQUIREMENTS_NOTE,
  DESKTOP_SUPPORT_URL,
  MAC_INSTALL,
  MAC_UPDATE_STEPS,
  macInstallSteps,
  productFaq,
  updatesAnswer,
  WINDOWS_INSTALL,
  windowsInstallSteps,
} from './content';
import { DesktopFaq } from './DesktopFaq';
import { DownloadPanel } from './DownloadPanel';
import { InstallGuide } from './InstallGuide';
import { CallStage, HeroStage, LessonStage, RemoteStage, ShareStage } from './Stages';
import { SupportAction } from './SupportAction';
import { useDesktopDownload } from './useDesktopDownload';

const revealEase = [0.22, 1, 0.36, 1] as const;

export const DesktopView = () => {
  const download = useDesktopDownload();
  const reduceMotion = useReducedMotion();

  return (
    <div className="overflow-x-clip bg-gray-0 text-gray-100">
      <section className="relative px-4 pb-24 pt-32 md:px-6 md:pt-40 lg:pb-32 lg:pt-44">
        <div className="pointer-events-none absolute right-[-8rem] top-24 size-[36rem] rounded-full bg-brand-0 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12">
          <motion.div
            className="flex flex-col items-start gap-8"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: revealEase }}
          >
            <div className="flex flex-col gap-5">
              <h1 className="font-nevermind max-w-[14ch] text-[2.6rem] font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[4.5rem]">
                {DESKTOP_COPY.title}
              </h1>
              <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
                {DESKTOP_COPY.lead}
              </p>
            </div>
            <DownloadPanel model={download} id="download" />
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.08,
              ease: revealEase,
            }}
          >
            <HeroStage />
          </motion.div>
        </div>
      </section>

      <section className="px-4 py-16 md:px-6 lg:py-28">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5 lg:order-2">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Всё для занятий — в&nbsp;одном приложении
            </h2>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Видеосвязь, доска, материалы, заметки и&nbsp;расписание работают так&nbsp;же, как
              в&nbsp;браузере. Открывайте sovlium в&nbsp;отдельном окне и&nbsp;проводите занятия
              привычным способом.
            </p>
            <ul className="flex flex-wrap gap-2 font-manrope text-sm text-gray-70">
              {['Видеосвязь', 'Доска', 'Материалы', 'Заметки', 'Расписание'].map((item) => (
                <li key={item} className="rounded-full bg-gray-5 px-3 py-1.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <LessonStage />
        </div>
      </section>

      <section className="px-4 py-8 md:px-6 lg:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Звонок поверх других окон
            </h2>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Откройте звонок в&nbsp;плавающем окне. Так вы&nbsp;сможете видеть собеседника
              и&nbsp;управлять звонком, пока работаете с&nbsp;документами или другими программами.
            </p>
          </div>
          <CallStage />
        </div>
      </section>

      <section className="px-4 py-16 md:px-6 lg:py-28">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5 lg:order-2">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Рисуйте поверх экрана во&nbsp;время занятия
            </h2>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Покажите ученику документ, презентацию или другую программу. Во&nbsp;время
              демонстрации всего экрана можно рисовать поверх него, чтобы выделить важное или что-то
              объяснить.
            </p>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Ученик увидит рисунки, даже если участвует в&nbsp;занятии через браузер.
            </p>
            <p className="font-manrope text-base font-medium text-gray-100">
              Для рисования приложение нужно только репетитору.
            </p>
          </div>
          <ShareStage />
        </div>
      </section>

      <section className="px-4 py-8 md:px-6 lg:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Дайте ученику управлять вашим компьютером
            </h2>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Во&nbsp;время занятия ученик может работать с&nbsp;программами на&nbsp;вашем
              компьютере. Он сможет перемещать курсор, нажимать кнопки и&nbsp;вводить текст.
            </p>
            <p className="font-manrope max-w-xl text-lg leading-7 text-gray-70">
              Вы решаете, кому разрешить управление, и&nbsp;можете остановить его в&nbsp;любой
              момент.
            </p>
            <p className="font-manrope text-base font-medium text-gray-100">
              Приложение нужно на&nbsp;вашем компьютере. Ученик управляет им из&nbsp;браузера.
            </p>
          </div>
          <RemoteStage />
        </div>
      </section>

      <section className="px-4 py-8 md:px-6 lg:py-12">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10">
          <div className="flex max-w-3xl flex-col gap-4">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Работайте там, где удобно
            </h2>
            <p className="font-manrope text-lg leading-7 text-gray-70">
              В&nbsp;браузере и&nbsp;приложении доступны одни и&nbsp;те&nbsp;же кабинеты, материалы
              и&nbsp;расписание. Выберите удобный способ работы — данные сохраняются в&nbsp;вашем
              аккаунте.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="flex flex-col gap-5 rounded-[28px] bg-gray-5 p-7 md:p-10">
              <h3 className="font-nevermind text-2xl font-medium">В браузере</h3>
              <ul className="flex flex-col gap-3 font-manrope text-base leading-6 text-gray-70">
                <li>Занятия без установки</li>
                <li>Видеосвязь, доска и материалы</li>
                <li>Просмотр демонстрации с рисунками</li>
                <li>Управление компьютером репетитора</li>
              </ul>
              <Link
                href={APP_URL}
                className="mt-auto w-fit font-manrope text-base font-semibold text-gray-100 underline decoration-gray-100/30 underline-offset-4 hover:decoration-gray-100"
              >
                Открыть sovlium
              </Link>
            </article>
            <article className="flex flex-col gap-5 rounded-[28px] bg-gray-100 p-7 text-gray-0 md:p-10">
              <h3 className="font-nevermind text-2xl font-medium">В приложении</h3>
              <ul className="flex flex-col gap-3 font-manrope text-base leading-6 text-gray-20">
                <li>Отдельное окно sovlium</li>
                <li>Звонок поверх других программ</li>
                <li>Рисование поверх демонстрации всего экрана</li>
                <li>Передача управления компьютером</li>
              </ul>
              <a
                href="#download"
                className="mt-auto w-fit font-manrope text-base font-semibold text-gray-0 underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                Скачать приложение
              </a>
            </article>
          </div>
          <p className="max-w-3xl rounded-3xl bg-gray-5 px-6 py-5 font-manrope text-base leading-6 text-gray-80">
            Для рисования поверх экрана приложение нужно только репетитору.
            <br />
            Управлять компьютером репетитора ученик может из&nbsp;браузера. Приложение нужно
            на&nbsp;том компьютере, которым управляют.
          </p>
        </div>
      </section>

      <section id="beta" className="scroll-mt-28 px-4 py-16 md:px-6 lg:py-24">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 rounded-[32px] border border-gray-10 bg-gray-0 px-6 py-10 md:px-12 md:py-12">
          <p className="font-manrope text-sm font-semibold uppercase tracking-[0.14em] text-gray-50">
            {DESKTOP_COPY.badge}
          </p>
          <h2 className="font-nevermind max-w-3xl text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
            Приложение пока в&nbsp;бета-тестировании
          </h2>
          <p className="font-manrope max-w-3xl text-lg leading-7 text-gray-70">
            Мы проверяем приложение на&nbsp;разных компьютерах, исправляем ошибки и&nbsp;добавляем
            новые возможности.
          </p>
          <p className="font-manrope max-w-3xl text-base leading-6 text-gray-60">
            Некоторые функции пока могут работать нестабильно. Если заметите ошибку или захотите
            предложить улучшение, напишите нам.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <SupportAction>Написать в поддержку</SupportAction>
            <a
              href={DESKTOP_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-manrope text-base font-medium text-gray-80 underline decoration-gray-80/40 underline-offset-4 hover:decoration-gray-80"
            >
              База знаний
            </a>
            <a
              href="#updates"
              className="font-manrope text-base font-medium text-gray-80 underline decoration-gray-80/40 underline-offset-4 hover:decoration-gray-80"
            >
              Как выходят обновления
            </a>
          </div>
        </div>
      </section>

      <section id="requirements" className="scroll-mt-28 px-4 py-8 md:px-6 lg:py-12">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8">
          <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-4xl">
            Какие компьютеры поддерживаются
          </h2>
          <dl className="grid gap-4 md:grid-cols-3">
            {DESKTOP_REQUIREMENTS.map((item) => (
              <div
                key={`${item.system}-${item.detail}`}
                className="rounded-3xl bg-gray-5 px-6 py-5"
              >
                <dt className="font-nevermind text-xl font-medium">{item.system}</dt>
                <dd className="font-manrope mt-2 text-base leading-6 text-gray-60">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
          <p className="font-manrope max-w-3xl text-sm leading-5 text-gray-50">
            {DESKTOP_REQUIREMENTS_NOTE}
          </p>
        </div>
      </section>

      <div id="install" className="scroll-mt-28">
        <InstallGuide
          id="windows"
          title={WINDOWS_INSTALL.title}
          intro={WINDOWS_INSTALL.intro}
          steps={windowsInstallSteps()}
          note={WINDOWS_INSTALL.note}
        />
        <InstallGuide
          id="macos"
          title={MAC_INSTALL.title}
          intro={MAC_INSTALL.intro}
          steps={macInstallSteps()}
          note={MAC_INSTALL.note}
          support
        />
      </div>

      <section id="updates" className="scroll-mt-28 px-4 py-12 md:px-6 lg:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
              Как обновить приложение
            </h2>
            {updatesAnswer().map((paragraph) => (
              <p key={paragraph} className="font-manrope text-lg leading-7 text-gray-70">
                {paragraph}
              </p>
            ))}
          </div>
          {DESKTOP_DISTRIBUTION.macAutoUpdateInstall ? null : (
            <ol className="flex flex-col gap-4">
              {MAC_UPDATE_STEPS.map((step, index) => (
                <li key={step} className="flex gap-4 font-manrope text-base leading-6 text-gray-70">
                  <span className="font-nevermind text-xl text-brand-80">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <DesktopFaq title="Частые вопросы" items={productFaq()} defaultValue="item-1" />

      <section className="px-4 pb-24 pt-8 md:px-6 lg:pb-32">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-start gap-8 rounded-[32px] bg-gray-100 px-6 py-12 text-gray-0 md:px-12 md:py-16">
          <h2 className="font-nevermind max-w-[16ch] text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Скачать sovlium для&nbsp;компьютера
          </h2>
          <p className="font-manrope max-w-xl text-lg leading-7 text-gray-20">
            Проводите занятия в&nbsp;отдельном приложении. Ваши кабинеты и&nbsp;материалы уже здесь
            — просто войдите в&nbsp;аккаунт.
          </p>
          <DownloadPanel model={download} tone="dark" />
        </div>
      </section>
    </div>
  );
};
