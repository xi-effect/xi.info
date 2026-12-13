import { ReactNode } from 'react';
import { Link } from '@xipkg/link';
import Image from 'next/image';
import { FooterPromoSection } from './FooterPromoSection';

interface SectionLink {
  link: string;
  title: string;
  onClick?: () => void;
}

interface Section {
  title: string;
  links: SectionLink[];
}

interface FooterProps {
  topContent?: ReactNode;
  sections?: Section[];
  /** Один логотип (для светлой или тёмной темы) */
  logoPath?: string;
  /** Логотип для светлой темы (при использовании вместе с logoPathDark переключается по теме) */
  logoPathLight?: string;
  /** Логотип для тёмной темы (при использовании вместе с logoPathLight переключается по теме) */
  logoPathDark?: string;
  classNameFooter?: string;
  /** Классы для внутреннего footer (по умолчанию светлый фон в light, прозрачный в dark) */
  innerClassNameFooter?: string;
  /**
   * true = текст подстраивается под data-theme (светлая тема → тёмный текст, тёмная → светлый).
   * false/undefined = футер всегда с тёмным фоном (xi.land), текст всегда светлый.
   */
  themeAwareContent?: boolean;
  backgroundImageUrl?: string;
  mobileBackgroundImageUrl?: string;
  /** Явное управление промо-блоком; без пропа скрывается на поддоменах support, wiki, vacancy, jobs, job */
  showPromoSection?: boolean;
  /**
   * Origin для ссылок от корня (/prices, /legal/...).
   * На xi.land пустой: страницы живут на том же хосте.
   * На сателлитах (support, vacancy) — https://sovlium.ru, иначе пути резолвятся в 404.
   */
  linkOrigin?: string;
  /** Декор поверх тёмного футера. Клики должны быть отключены у самого декора. */
  decoration?: ReactNode;
}

const withLinkOrigin = (href: string, origin: string) => {
  if (!origin || !href.startsWith('/') || href.startsWith('//')) return href;
  return `${origin.replace(/\/$/, '')}${href}`;
};

export const defaultFooterSections: Section[] = [
  {
    title: 'Продукт',
    links: [
      { link: '/classrooms', title: 'Кабинеты' },
      { link: '/calendar', title: 'Расписание' },
      { link: '/calls', title: 'Видеозвонки' },
      { link: '/whiteboard', title: 'Онлайн-доска' },
      { link: '/materials', title: 'Материалы' },
      { link: '/payments', title: 'Оплаты' },
      { link: '/desktop', title: 'Приложение для компьютера' },
    ],
  },
  {
    title: 'Клиентам',
    links: [
      { link: '/prices', title: 'Тарифы' },
      { link: 'https://support.sovlium.ru/', title: 'База знаний' },
      { link: 'https://t.me/sovlium_support_bot', title: 'Поддержка' },
      { link: '/roadmap', title: 'План развития' },
    ],
  },
  {
    title: 'Компания',
    links: [
      { link: '/about', title: 'О нас' },
      { link: '/blog', title: 'Блог' },
      { link: '/legal', title: 'Документы' },
      { link: 'https://vacancy.sovlium.ru/', title: 'Вакансии' },
    ],
  },
  {
    title: 'Социальные сети',
    links: [
      { link: 'https://vk.com/sovlium', title: 'ВКонтакте' },
      { link: 'https://t.me/sovlium', title: 'Telegram' },
    ],
  },
];

const legalDocumentLinks: SectionLink[] = [
  { link: '/prices', title: 'Тарифы' },
  { link: '/legal/terms', title: 'Условия использования' },
  { link: '/legal/offer', title: 'Оферта' },
  { link: '/legal/payment-refund', title: 'Оплата и возврат' },
  { link: '/legal/requisites', title: 'Реквизиты' },
  { link: '/legal/privacy', title: 'Политика конфиденциальности' },
  { link: '/legal/consent', title: 'Согласие на обработку персональных данных' },
  { link: '/legal/marketing-consent', title: 'Согласие на рекламные сообщения' },
];

const email = 'support@sovlium.ru';

const Footer = ({
  sections: customSections,
  logoPath = '/logofordark.svg',
  logoPathLight,
  logoPathDark,
  classNameFooter = '',
  innerClassNameFooter = 'bg-gray-100 dark:bg-transparent',
  themeAwareContent = false,
  showPromoSection,
  linkOrigin = '',
  decoration,
}: FooterProps = {}) => {
  const footerSections = customSections || defaultFooterSections;
  const href = (path: string) => withLinkOrigin(path, linkOrigin);
  const useThemeLogos = logoPathLight != null && logoPathDark != null;

  const titleClass = themeAwareContent
    ? 'text-gray-90 dark:text-gray-60 text-m-base xs:text-lg mb-0 mt-0'
    : 'text-gray-60 text-m-base xs:text-l-base mb-0 mt-0';
  const linkClass = themeAwareContent
    ? 'no-underline text-m-base text-gray-100 decoration-gray-100 dark:text-gray-0 dark:hover:text-gray-0 dark:hover:decoration-gray-0 xs:text-l-base hover:text-gray-100 hover:decoration-gray-100'
    : 'no-underline text-m-base text-gray-0 xs:text-l-base hover:text-gray-0 hover:decoration-gray-0';
  const bottomRowClass = themeAwareContent
    ? 'text-xs-base xl:text-m-base text-gray-90 dark:text-gray-60 dark:xl:text-gray-0 xs:gap-x-8 flex flex-wrap justify-between gap-x-4 gap-y-2'
    : 'text-xs-base xl:text-m-base text-gray-60 xl:text-gray-0 xs:gap-x-8 flex flex-wrap justify-between gap-x-4 gap-y-2';
  const emailLinkClass = themeAwareContent
    ? 'text-gray-90 decoration-gray-90 dark:text-gray-60 dark:xl:text-gray-0 dark:hover:text-gray-0 dark:hover:decoration-gray-0 hover:text-gray-90 hover:decoration-gray-90 xl:text-[16px]'
    : 'text-gray-60 xl:text-gray-0 hover:text-gray-0 hover:decoration-gray-0 xl:text-[16px]';
  const legalDocLinkClass = themeAwareContent
    ? 'no-underline text-xxs-base text-gray-80 dark:text-gray-60 hover:text-gray-100 dark:hover:text-gray-40'
    : 'no-underline text-xxs-base text-gray-60 hover:text-gray-40';

  const renderSection = (section: Section) => (
    <div key={section.title} className="xs:gap-6 flex flex-col gap-4">
      <p className={titleClass}>{section.title}</p>
      <ul className="xs:gap-6 mt-0 mb-0 flex flex-col gap-6 pl-0">
        {section.links.map((link, index) => (
          <li key={index} className="mt-0 mb-0 list-none">
            {link.onClick ? (
              <button
                type="button"
                onClick={link.onClick}
                className={`${linkClass} cursor-pointer border-0 bg-transparent p-0 text-left underline-offset-4 transition hover:underline`}
              >
                {link.title}
              </button>
            ) : (
              <Link
                className={linkClass}
                variant="hover"
                href={customSections ? link.link : href(link.link)}
                size="l"
              >
                {link.title}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <FooterPromoSection showPromoSection={showPromoSection} />
      <div className={classNameFooter}>
        <footer
          className={`relative z-10 flex overflow-hidden rounded-t-4xl xl:rounded-t-[64px] ${innerClassNameFooter}`}
        >
          {decoration}
          <div className="mx-auto flex w-full max-w-[1320px] flex-col px-4 md:px-6">
            <div
              className={`relative flex w-full flex-col gap-8 py-8 xl:flex-row xl:justify-between xl:gap-16 xl:py-16 ${themeAwareContent ? 'text-gray-0 dark:text-gray-0' : 'text-gray-0'}`}
            >
              <div className="relative shrink-0">
                <Link
                  href="/"
                  className="xs:h-6 xs:w-50.5 relative mt-0 mb-0 h-4 w-33.5 2xl:h-10 2xl:w-84"
                >
                  {useThemeLogos ? (
                    <>
                      <Image
                        alt="sovlium logo"
                        src={logoPathLight}
                        width={216}
                        height={64}
                        priority={false}
                        className="mt-0 mb-0 block dark:hidden"
                      />
                      <Image
                        alt="sovlium logo"
                        src={logoPathDark}
                        width={216}
                        height={64}
                        priority={false}
                        className="mt-0 mb-0 hidden dark:block"
                      />
                    </>
                  ) : (
                    <Image
                      alt="sovlium logo"
                      src={logoPath}
                      width={216}
                      height={64}
                      priority={false}
                    />
                  )}
                </Link>
              </div>
              <div className="z-5 flex flex-col gap-8 xl:gap-16">
                <div className="xs:grid-cols-2 xs:gap-y-10 grid grid-cols-1 gap-8 md:grid-cols-4 xl:justify-end 2xl:grid-cols-[repeat(4,minmax(0,240px))]">
                  {footerSections.map(renderSection)}
                </div>
                <div
                  className={
                    themeAwareContent
                      ? 'text-xxs-base xs:text-xs-base text-gray-90 dark:text-gray-60 leading-relaxed'
                      : 'text-xxs-base xs:text-xs-base text-gray-60 leading-relaxed'
                  }
                >
                  <p className="m-0">
                    Индивидуальный предприниматель Букшев Игорь Владимирович · ОГРНИП
                    326784700178496 · ИНН 781102952900
                  </p>
                  <p className="m-0 mt-2">
                    Цены указаны в рублях РФ. НДС не облагается в связи с применением УСН.
                  </p>
                </div>
                <div className={bottomRowClass}>
                  <span>&copy; sovlium с 2025 года</span>
                  <span className="xs:order-1">
                    <Link
                      className={emailLinkClass}
                      target="_blank"
                      variant="hover"
                      href={`mailto:${email}`}
                      size="s"
                    >
                      {email}
                    </Link>
                  </span>
                  <span>Сделано с ♥ в России</span>
                </div>
                <nav
                  aria-label="Документы"
                  className="border-gray-80/30 flex flex-col gap-3 border-t pt-6"
                >
                  <p className={titleClass}>Документы</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {legalDocumentLinks.map((link) => (
                      <Link
                        key={link.link}
                        className={legalDocLinkClass}
                        variant="hover"
                        href={href(link.link)}
                        size="s"
                      >
                        {link.title}
                      </Link>
                    ))}
                  </div>
                </nav>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Footer;
