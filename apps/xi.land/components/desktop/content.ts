import { SUPPORT_URL } from 'lib/app_urls';

import type { DesktopAssetId } from 'lib/desktop/release';

/**
 * Статус бета и подписей правится здесь.
 * Тексты про SmartScreen, Gatekeeper и обновления читают эти флаги.
 *
 * Минимум ОС сверен с Electron 38.8.6 в apps/xi.electron:
 * — macOS 11 убран в Electron 38, нужен macOS 12 Monterey или новее;
 * — Windows 7/8 не поддерживаются с Electron 23, нужен Windows 10 или новее;
 * — сборки: Windows x64, macOS arm64 и macOS x64 (electron-builder.yml).
 * Память и модель процессора в конфигурации не заданы — на странице их нет.
 */
export const DESKTOP_DISTRIBUTION = {
  isBeta: true,
  /** Установщик Windows подписан сертификатом издателя. */
  windowsSigned: false,
  /** Сборка macOS подписана Developer ID и нотарифицирована Apple. */
  macSignedAndNotarized: false,
  /** Установка обновления из приложения на macOS доходит до конца. */
  macAutoUpdateInstall: false,
  /** На Windows приложение само проверяет новые версии и скачивает их. Установка запускается по кнопке. */
  windowsInAppUpdates: true,
} as const;

export const DESKTOP_SUPPORT_URL = SUPPORT_URL;

export const DESKTOP_GUIDE_URL = `${SUPPORT_URL}/tutor/install-and-help/desktop-app`;

export const DESKTOP_COPY = {
  badge: 'Бета-версия',
  guide: 'Как установить',
  title: 'sovlium для\u00A0компьютера',
  lead: 'Проводите занятия в\u00A0отдельном приложении для\u00A0Windows и\u00A0macOS. Показывайте свой экран, рисуйте поверх него и\u00A0давайте ученику управление компьютером.',
  officialNote: [
    'Приложение пока в\u00A0бета-тестировании.',
    'При установке система может показать предупреждение.',
  ],
  otherVersions: 'Другие платформы',
  macArchTitle: 'Не\u00A0знаете, какой у\u00A0вас Mac?',
  macArchHint:
    'Откройте меню Apple → Об\u00A0этом Mac. Если видите чип серии\u00A0M, выберите Apple Silicon. Если указан процессор Intel\u00A0— версию для\u00A0Intel.',
  mobileNote:
    'Приложение доступно для\u00A0Windows и\u00A0macOS. Выберите версию для\u00A0своего компьютера.',
  loading: 'Проверяем актуальную версию…',
  loadError:
    'Не\u00A0удалось загрузить список версий. Проверьте подключение к\u00A0интернету и\u00A0попробуйте ещё раз.',
  retry: 'Повторить',
} as const;

export const ASSET_CHOICE_LABEL: Record<DesktopAssetId, string> = {
  windows_x64: 'Windows',
  mac_arm64: 'Mac с\u00A0Apple Silicon',
  mac_x64: 'Mac с\u00A0Intel',
};

export const ASSET_BUTTON_LABEL: Record<DesktopAssetId, string> = {
  windows_x64: 'Скачать для Windows',
  mac_arm64: 'Скачать для Mac',
  mac_x64: 'Скачать для Mac',
};

export const ASSET_FULL_LABEL: Record<DesktopAssetId, string> = {
  windows_x64: 'Скачать для Windows',
  mac_arm64: 'Скачать для Mac с\u00A0Apple Silicon',
  mac_x64: 'Скачать для Mac с\u00A0Intel',
};

export type DesktopRequirement = {
  system: string;
  detail: string;
};

export const DESKTOP_REQUIREMENTS: readonly DesktopRequirement[] = [
  { system: 'Windows', detail: '10 и новее, 64-разрядная версия x64' },
  { system: 'Mac с\u00A0Apple Silicon', detail: 'macOS 12 Monterey и новее' },
  { system: 'Mac с\u00A0Intel', detail: 'macOS 12 Monterey и новее' },
];

export const DESKTOP_REQUIREMENTS_NOTE = 'Версий для Linux и Windows на\u00A0ARM пока нет.';

export type DesktopFaqLink = {
  href: string;
  label: string;
};

export type DesktopFaqItem = {
  id: string;
  title: string;
  paragraphs: readonly string[];
  links?: readonly DesktopFaqLink[];
  /** Кнопка открывает существующее окно поддержки. */
  support?: boolean;
};

export const updatesAnswer = (): readonly string[] => {
  const windows = DESKTOP_DISTRIBUTION.windowsInAppUpdates
    ? [
        'sovlium сам проверяет новые версии и скачивает обновление в\u00A0фоне. Когда оно готово, нажмите «Перезапустить и\u00A0обновить» или отложите кнопкой «Позже». Начиная с версии 0.3.0, закрытие приложения не запускает установку.',
        'Версию и состояние обновления смотрите в\u00A0настройках, в\u00A0блоке «О\u00A0приложении».',
      ]
    : ['На\u00A0Windows новую версию нужно скачать на\u00A0этой странице.'];

  const mac = DESKTOP_DISTRIBUTION.macAutoUpdateInstall
    ? [
        'sovlium проверяет наличие новых версий. Когда обновление доступно, его можно установить из\u00A0приложения.',
      ]
    : [
        'На\u00A0Mac sovlium сообщает о\u00A0новых версиях, но\u00A0обновления пока нужно устанавливать вручную.',
        'Скачайте новую версию с\u00A0этой страницы и\u00A0перенесите её в\u00A0папку Программы, заменив предыдущую.',
        'Ваш аккаунт и\u00A0материалы сохранятся.',
      ];

  return [...windows, ...mac];
};

export type InstallStep = {
  title: string;
  text: string;
};

export const WINDOWS_INSTALL = {
  title: 'Как установить sovlium на\u00A0Windows',
  intro: DESKTOP_DISTRIBUTION.windowsSigned
    ? 'Скачайте установщик и\u00A0откройте файл.'
    : 'Приложение пока не\u00A0имеет цифровой подписи. Поэтому Windows может показать предупреждение при\u00A0установке.',
  note: undefined,
} as const;

export const windowsInstallSteps = (): readonly InstallStep[] =>
  DESKTOP_DISTRIBUTION.windowsSigned
    ? [
        {
          title: 'Скачайте установщик',
          text: 'Нажмите «Скачать для Windows» на\u00A0этой странице.',
        },
        {
          title: 'Откройте файл и\u00A0следуйте инструкциям',
          text: 'Запустите скачанный установщик.',
        },
      ]
    : [
        {
          title: 'Скачайте установщик',
          text: 'Нажмите «Скачать для Windows» на\u00A0этой странице.',
        },
        {
          title: 'Откройте файл',
          text: 'Запустите скачанный установщик.',
        },
        {
          title: 'Если появилось предупреждение',
          text: 'Windows может сообщить о\u00A0неизвестном издателе. Это не\u00A0обязательно означает, что файл вредоносный, но\u00A0и\u00A0не\u00A0подтверждает его безопасность. Если вы\u00A0уверены в\u00A0источнике файла и\u00A0решили продолжить, нажмите «Подробнее» → «Выполнить в\u00A0любом случае», если такие действия доступны.',
        },
        {
          title: 'Если установить не\u00A0получилось',
          text: 'Напишите в\u00A0поддержку. По\u00A0возможности приложите скриншот предупреждения.',
        },
      ];

export const MAC_INSTALL = {
  title: 'Как установить sovlium на\u00A0Mac',
  intro: DESKTOP_DISTRIBUTION.macSignedAndNotarized
    ? 'Скачайте версию для\u00A0своего Mac, перенесите приложение в\u00A0папку Программы и\u00A0войдите в\u00A0аккаунт.'
    : 'Приложение пока не\u00A0подписано сертификатом разработчика и\u00A0не\u00A0прошло проверку Apple. Поэтому macOS может показать предупреждение при\u00A0первом запуске.',
  note: DESKTOP_DISTRIBUTION.macSignedAndNotarized
    ? undefined
    : 'Напишите в\u00A0поддержку и\u00A0приложите скриншот предупреждения.',
} as const;

export const macInstallSteps = (): readonly InstallStep[] =>
  DESKTOP_DISTRIBUTION.macSignedAndNotarized
    ? [
        {
          title: 'Скачайте версию для\u00A0своего Mac',
          text: 'Выберите сборку для\u00A0Apple Silicon или Intel.',
        },
        {
          title: 'Перенесите приложение в\u00A0Программы',
          text: 'Откройте DMG и\u00A0перенесите sovlium в\u00A0папку Программы.',
        },
        {
          title: 'Запустите приложение и\u00A0войдите в\u00A0аккаунт',
          text: 'Откройте sovlium из\u00A0папки Программы.',
        },
      ]
    : [
        {
          title: 'Скачайте приложение',
          text: 'Выберите версию для\u00A0Mac с\u00A0Apple Silicon или Intel.',
        },
        {
          title: 'Перенесите приложение в\u00A0Программы',
          text: 'Откройте скачанный DMG и\u00A0перетащите sovlium в\u00A0папку Программы.',
        },
        {
          title: 'Откройте sovlium',
          text: 'Если macOS покажет предупреждение, перейдите к\u00A0следующему шагу.',
        },
        {
          title: 'Разрешите запуск',
          text: 'Откройте Системные настройки → Конфиденциальность и\u00A0безопасность. Если доступна кнопка «Всё равно открыть», нажмите её и\u00A0подтвердите запуск.',
        },
        {
          title: 'Войдите в\u00A0аккаунт',
          text: 'Откройте sovlium из\u00A0папки Программы и\u00A0войдите в\u00A0свой аккаунт.',
        },
      ];

export const MAC_UPDATE_STEPS = [
  'Откройте sovlium.ru/desktop',
  'Скачайте новую версию для\u00A0своего Mac',
  'Откройте DMG и\u00A0замените приложение в\u00A0папке Программы',
  'Запустите sovlium',
] as const;

export const productFaq = (): readonly DesktopFaqItem[] => [
  {
    id: 'account',
    title: 'Нужно ли создавать новый аккаунт?',
    paragraphs: ['Нет. Войдите в\u00A0свой аккаунт sovlium.'],
  },
  {
    id: 'data',
    title: 'Сохранятся ли мои кабинеты и материалы?',
    paragraphs: [
      'Да. Кабинеты, доски и\u00A0материалы связаны с\u00A0аккаунтом. Они доступны и\u00A0в\u00A0браузере, и\u00A0в\u00A0приложении.',
    ],
  },
  {
    id: 'browser',
    title: 'Можно ли продолжать работать в браузере?',
    paragraphs: [
      'Да. Обычные занятия, доску и\u00A0материалы можно вести в\u00A0браузере.',
      'Для удалённого управления приложение нужно обоим участникам.',
    ],
  },
  {
    id: 'draw-browser',
    title: 'Нужно ли ученику устанавливать приложение, чтобы видеть рисунки на экране репетитора?',
    paragraphs: [
      'Нет. Если репетитор рисует поверх своего экрана в\u00A0приложении sovlium, ученик увидит рисунки и\u00A0в\u00A0браузере.',
    ],
  },
  {
    id: 'remote-app',
    title: 'Нужно ли приложение для удалённого управления?',
    paragraphs: [
      'Да. Приложение нужно и\u00A0репетитору, и\u00A0ученику. Через браузер управлять компьютером репетитора нельзя.',
      'Репетитор разрешает управление конкретному ученику и\u00A0может остановить его в\u00A0любой момент.',
    ],
  },
  {
    id: 'blocked',
    title: 'Почему Windows или macOS показывает предупреждение?',
    paragraphs: [
      'Приложение пока не\u00A0подписано сертификатом издателя. Из-за этого система может предупредить вас при\u00A0установке или первом запуске.',
    ],
    links: [{ href: '#install', label: 'Как установить приложение' }],
  },
  {
    id: 'updates-short',
    title: 'Как обновить приложение?',
    paragraphs: [
      DESKTOP_DISTRIBUTION.macAutoUpdateInstall
        ? 'Новые версии можно установить из\u00A0приложения.'
        : 'На\u00A0Windows sovlium сам скачивает новую версию: её ставят кнопкой «Перезапустить и\u00A0обновить» (с версии 0.3.0 закрытие приложения не запускает установку). На\u00A0Mac приложение сообщает о\u00A0новой версии, установить её нужно вручную.',
    ],
    links: [{ href: '#updates', label: 'Как обновить приложение' }],
  },
  {
    id: 'launch',
    title: 'Что делать, если приложение не запускается?',
    paragraphs: [
      'Напишите в\u00A0поддержку. Укажите свою операционную систему и\u00A0по\u00A0возможности приложите скриншот ошибки.',
    ],
    support: true,
  },
  {
    id: 'offline',
    title: 'Можно ли пользоваться приложением без интернета?',
    paragraphs: ['Для занятий нужен интернет. Отдельного офлайн-режима пока нет.'],
  },
];
