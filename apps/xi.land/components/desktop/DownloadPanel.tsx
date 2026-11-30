'use client';

import { useState } from 'react';
import { Button } from '@xipkg/button';

import type { DesktopAssetId } from 'lib/desktop/release';
import { DESKTOP_ASSET_IDS } from 'lib/desktop/release';
import { suggestedAsset } from 'lib/desktop/platform';

import {
  ASSET_BUTTON_LABEL,
  ASSET_CHOICE_LABEL,
  ASSET_FULL_LABEL,
  DESKTOP_COPY,
  DESKTOP_DISTRIBUTION,
} from './content';
import type { DownloadModel } from './useDesktopDownload';

const primaryClassName =
  'inline-flex h-auto min-h-14 w-full items-center justify-center rounded-2xl border-0 px-7 py-3.5 text-lg font-semibold leading-6 sm:w-auto';

type DownloadPanelProps = {
  model: DownloadModel;
  id?: string;
  tone?: 'light' | 'dark';
};

const fileNameOf = (url: string) => {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '');
  } catch {
    return '';
  }
};

const DownloadLink = ({ url, label }: { url: string; label: string }) => (
  <Button asChild variant="primary" className={primaryClassName}>
    <a href={url} download={fileNameOf(url)} rel="noopener noreferrer">
      {label}
    </a>
  </Button>
);

export const DownloadPanel = ({ model, id, tone = 'light' }: DownloadPanelProps) => {
  const dark = tone === 'dark';
  const muted = dark ? 'text-gray-30' : 'text-gray-60';
  const quiet = dark ? 'text-gray-40' : 'text-gray-50';
  const [othersOpen, setOthersOpen] = useState(false);
  const suggestion = model.mobile ? null : suggestedAsset(model.os, model.macArch);
  const activeUrl = suggestion ? model.release?.assets[suggestion] : undefined;
  const showMacChoice =
    model.status === 'ready' && !model.mobile && model.os === 'mac' && suggestion === null;
  const showComputerList = model.status === 'ready' && (model.mobile || model.os === 'other');

  const shownDirectly: readonly DesktopAssetId[] = showComputerList
    ? DESKTOP_ASSET_IDS
    : showMacChoice
      ? ['mac_arm64', 'mac_x64']
      : suggestion
        ? [suggestion]
        : [];
  const otherAssets = DESKTOP_ASSET_IDS.filter(
    (assetId) => !shownDirectly.includes(assetId),
  ).flatMap((assetId) => {
    const url = model.release?.assets[assetId];
    return url ? [{ assetId, url }] : [];
  });

  return (
    <div id={id} className="flex scroll-mt-28 flex-col items-start gap-4">
      {model.status === 'loading' ? (
        <>
          <div className="h-14 w-full max-w-xs animate-pulse rounded-2xl bg-gray-10" aria-hidden />
          <p className={`font-manrope text-sm ${quiet}`}>{DESKTOP_COPY.loading}</p>
        </>
      ) : null}

      {model.status === 'error' ? (
        <div
          className={`flex w-full max-w-md flex-col items-start gap-3 rounded-2xl px-5 py-4 ${dark ? 'bg-white/10' : 'bg-gray-5'}`}
        >
          <p
            className={`font-manrope text-base leading-6 ${dark ? 'text-gray-10' : 'text-gray-80'}`}
          >
            {DESKTOP_COPY.loadError}
          </p>
          <Button
            type="button"
            variant="secondary"
            className="rounded-xl border-0"
            onClick={model.retry}
          >
            {DESKTOP_COPY.retry}
          </Button>
        </div>
      ) : null}

      {model.status === 'ready' && model.release ? (
        <>
          {DESKTOP_DISTRIBUTION.isBeta ? (
            <p className="inline-flex items-center rounded-full bg-brand-0 px-3 py-1 font-manrope text-sm font-semibold text-brand-100">
              {DESKTOP_COPY.badge}
            </p>
          ) : null}

          {showComputerList ? (
            <p
              className={`font-manrope max-w-md text-base leading-6 ${dark ? 'text-gray-20' : 'text-gray-70'}`}
            >
              {DESKTOP_COPY.mobileNote}
            </p>
          ) : null}

          {showMacChoice ? (
            <>
              <p className={`font-manrope font-medium ${dark ? 'text-gray-0' : 'text-gray-100'}`}>
                {DESKTOP_COPY.macArchTitle}
              </p>
              <p
                className={`font-manrope max-w-md text-base leading-6 ${dark ? 'text-gray-20' : 'text-gray-70'}`}
              >
                {DESKTOP_COPY.macArchHint}
              </p>
            </>
          ) : null}

          {suggestion && activeUrl ? (
            <DownloadLink url={activeUrl} label={ASSET_BUTTON_LABEL[suggestion]} />
          ) : null}

          {showMacChoice || showComputerList ? (
            <div className="flex flex-col items-start gap-3">
              {(showComputerList ? DESKTOP_ASSET_IDS : (['mac_arm64', 'mac_x64'] as const)).map(
                (assetId) => {
                  const url = model.release?.assets[assetId];
                  if (!url) return null;
                  return <DownloadLink key={assetId} url={url} label={ASSET_FULL_LABEL[assetId]} />;
                },
              )}
            </div>
          ) : null}

          <p className={`font-manrope text-sm leading-5 ${muted}`}>
            Версия {model.release.version}
          </p>

          {otherAssets.length > 0 && !showComputerList ? (
            <div className="flex flex-col items-start gap-3">
              <button
                type="button"
                aria-expanded={othersOpen}
                onClick={() => setOthersOpen((open) => !open)}
                className={`cursor-pointer appearance-none border-0 bg-transparent p-0 font-manrope text-sm font-medium underline decoration-current underline-offset-4 ${dark ? 'text-gray-0' : 'text-gray-80'}`}
              >
                {DESKTOP_COPY.otherVersions}
              </button>
              {othersOpen ? (
                <div className="flex flex-col items-start gap-2">
                  {otherAssets.map(({ assetId, url }) => (
                    <a
                      key={assetId}
                      href={url}
                      download={fileNameOf(url)}
                      rel="noopener noreferrer"
                      className={`font-manrope text-base font-medium underline decoration-current underline-offset-4 ${dark ? 'text-gray-0' : 'text-gray-100'}`}
                    >
                      {ASSET_CHOICE_LABEL[assetId]}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <p className={`font-manrope text-sm leading-5 ${quiet}`}>{DESKTOP_COPY.officialNote}</p>
        </>
      ) : null}
    </div>
  );
};
