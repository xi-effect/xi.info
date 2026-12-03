import { DesktopView } from 'components/desktop/DesktopView';
import { JsonLd } from 'components/seo/JsonLd';
import {
  breadcrumbJsonLd,
  desktopSoftwareJsonLd,
  graphJsonLd,
  webPageJsonLd,
} from 'lib/seo/jsonld';
import { createPageMetadata } from 'lib/seo/metadata';

export const metadata = createPageMetadata('/desktop');

export default function DesktopPage() {
  return (
    <>
      <JsonLd
        data={graphJsonLd(
          webPageJsonLd('/desktop'),
          breadcrumbJsonLd('/desktop'),
          desktopSoftwareJsonLd,
        )}
      />
      <main>
        <DesktopView />
      </main>
    </>
  );
}
