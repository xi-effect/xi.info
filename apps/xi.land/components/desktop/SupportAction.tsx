'use client';

import { useSupportModal } from 'components/support/SupportModalContext';

type SupportActionProps = {
  children: string;
  className?: string;
};

export const SupportAction = ({ children, className }: SupportActionProps) => {
  const { open } = useSupportModal();

  return (
    <button
      type="button"
      onClick={open}
      className={
        className ??
        'w-fit rounded-xl bg-gray-100 px-4 py-2.5 font-manrope text-sm font-semibold text-gray-0 hover:bg-gray-90'
      }
    >
      {children}
    </button>
  );
};
