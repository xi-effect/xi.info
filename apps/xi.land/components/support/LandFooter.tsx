'use client';

import { usePathname } from 'next/navigation';
import { Footer, defaultFooterSections } from 'pkg.footer';
import { useCampaign } from 'components/campaign/CampaignProvider';
import { useSnowPreference } from 'components/campaign/SnowPreference';
import { FloatingSnowflake } from 'components/campaign/FloatingSnowflake';
import { useSupportModal } from './SupportModalContext';

const SUPPORT_HREF = 'https://t.me/sovlium_support_bot';

export const LandFooter = () => {
  const { open } = useSupportModal();
  const campaign = useCampaign();
  const pathname = usePathname();
  const { enabled: snowOn } = useSnowPreference();
  const showSnow = campaign.decorations && (pathname !== '/prices' || snowOn);

  const sections = defaultFooterSections.map((section) => ({
    ...section,
    links: section.links.map((link) =>
      link.link === SUPPORT_HREF ? { ...link, onClick: open } : link,
    ),
  }));

  return (
    <Footer
      sections={sections}
      decoration={
        showSnow ? (
          <>
            <FloatingSnowflake
              index={1}
              tone="light"
              motion="drift"
              rotate={-12}
              className="absolute top-36 left-10 z-0 hidden size-20 opacity-40 xl:block"
            />
            <FloatingSnowflake
              index={8}
              tone="light"
              motion="sway"
              rotate={6}
              delay={0.4}
              className="absolute top-8 right-6 z-0 size-12 opacity-35 sm:right-10 sm:size-14"
            />
            <FloatingSnowflake
              index={12}
              tone="light"
              motion="bob"
              delay={0.8}
              className="absolute bottom-28 left-8 z-0 hidden size-14 opacity-30 xl:block"
            />
          </>
        ) : null
      }
    />
  );
};
