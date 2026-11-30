'use client';

import { useCallback, useEffect, useState } from 'react';

import { loadDesktopRelease, type DesktopRelease } from 'lib/desktop/release';
import { detectDesktopPlatform, type DesktopPlatform } from 'lib/desktop/platform';

export type DownloadModel = DesktopPlatform & {
  status: 'loading' | 'ready' | 'error';
  release: DesktopRelease | null;
  retry: () => void;
};

export const useDesktopDownload = (): DownloadModel => {
  const [attempt, setAttempt] = useState(0);
  const [model, setModel] = useState<Omit<DownloadModel, 'retry'>>({
    status: 'loading',
    release: null,
    os: 'other',
    macArch: null,
    mobile: false,
  });

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    setModel((current) => ({ ...current, status: 'loading' }));

    void (async () => {
      const [releaseResult, platform] = await Promise.all([
        loadDesktopRelease()
          .then((release) => ({ release, failed: false }))
          .catch(() => ({ release: null, failed: true })),
        detectDesktopPlatform().catch(() => ({
          os: 'other' as const,
          macArch: null,
          mobile: false,
        })),
      ]);

      if (cancelled) return;
      setModel({
        status: releaseResult.failed || !releaseResult.release ? 'error' : 'ready',
        release: releaseResult.release,
        os: platform.os,
        macArch: platform.macArch,
        mobile: platform.mobile,
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { ...model, retry };
};
