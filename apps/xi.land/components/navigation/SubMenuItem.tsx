import Link from 'next/link';

export const SubMenuItem = ({
  title,
  href,
  setActive,
}: {
  title: string;
  href: string;
  setActive: (item: string | null) => void;
}) => (
  <Link
    href={href}
    onClick={() => setActive(null)}
    className="flex whitespace-nowrap rounded-[2px] px-3 py-2 text-m-base text-gray-100 underline-offset-4 transition-colors duration-200 hover:underline dark:text-gray-0"
  >
    {title}
  </Link>
);
