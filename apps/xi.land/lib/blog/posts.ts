export type BlogPostT = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: readonly string[];
  index: boolean;
};

export const blogPosts: readonly BlogPostT[] = [
  {
    slug: 'sovlium-dlya-kompyutera',
    title: 'sovlium теперь и на компьютере. И дело не только в отдельном окне',
    description:
      'У sovlium появилось приложение для Windows и macOS. В нём можно оставить звонок поверх окон, рисовать на своём экране и дать ученику поработать с программой на вашем компьютере.',
    date: '2026-12-11',
    category: 'Новости sovlium',
    tags: ['sovlium', 'репетиторы', 'приложение', 'Windows', 'macOS'],
    index: true,
  },
  {
    slug: 'sovlium-zavershenie-testirovaniya-2026',
    title: 'Завершаем тестирование sovlium: что изменится для пользователей',
    description:
      'В октябре мы завершаем тестирование sovlium и переходим к тарифам. Базовый тариф останется бесплатным, для большего числа кабинетов появится Про. Рассказываем, что изменится и что будет дальше.',
    date: '2026-10-16',
    category: 'Новости sovlium',
    tags: ['sovlium', 'репетиторы', 'онлайн-образование', 'EdTech', 'тарифы', 'тестирование'],
    index: true,
  },
  {
    slug: 'pochti-god-s-sovlium',
    title: 'Почти год с sovlium: как изменилась платформа за время бета-теста',
    description:
      'За одиннадцать месяцев бета-теста sovlium заметно изменился. Рассказываем, что произошло с доской, видеозвонками, расписанием, материалами, заметками и другими частями платформы.',
    date: '2026-10-11',
    category: 'Новости sovlium',
    tags: ['sovlium', 'репетиторы', 'онлайн-образование', 'EdTech', 'бета-тест', 'обновления'],
    index: true,
  },
];

export const getBlogPost = (slug: string) => blogPosts.find((post) => post.slug === slug);

export const formatBlogDate = (date: string) =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));
