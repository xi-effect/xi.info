/**
 * Список установщиков живёт на releases.sovlium.ru и подхватывается без деплоя лендинга.
 * Версии и имена файлов отсюда не хардкодятся.
 */

export const DESKTOP_RELEASES_ORIGIN = 'https://releases.sovlium.ru';
export const DESKTOP_MANIFEST_URL = `${DESKTOP_RELEASES_ORIGIN}/desktop/downloads.json`;
const RELEASES_DIRECTORY = `${DESKTOP_RELEASES_ORIGIN}/desktop/`;

export const DESKTOP_ASSET_IDS = ['windows_x64', 'mac_arm64', 'mac_x64'] as const;
export type DesktopAssetId = (typeof DESKTOP_ASSET_IDS)[number];

export type DesktopRelease = {
  version: string;
  assets: Partial<Record<DesktopAssetId, string>>;
};

const VERSION = /^\d+\.\d+\.\d+$/;
const FILE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,180}\.(exe|dmg)$/;

const ASSET_EXTENSION: Record<DesktopAssetId, 'exe' | 'dmg'> = {
  windows_x64: 'exe',
  mac_arm64: 'dmg',
  mac_x64: 'dmg',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Имя файла — только относительное имя внутри каталога desktop.
 * Абсолютные адреса, `..` и чужой origin отклоняются.
 * Платформу выбирает ключ манифеста, имя не переписывается.
 */
export const toReleaseFileUrl = (assetId: DesktopAssetId, fileName: string): string | null => {
  if (fileName !== fileName.trim()) return null;
  const name = fileName.trim();
  if (!FILE_NAME.test(name)) return null;
  if (name.includes('..') || name.includes('/') || name.includes('\\') || name.includes('%')) {
    return null;
  }
  if (name.includes('://') || name.startsWith('//')) return null;
  if (!name.endsWith(`.${ASSET_EXTENSION[assetId]}`)) return null;

  let url: URL;
  try {
    url = new URL(name, RELEASES_DIRECTORY);
  } catch {
    return null;
  }

  if (url.origin !== DESKTOP_RELEASES_ORIGIN) return null;
  if (url.username || url.password) return null;
  if (url.search || url.hash) return null;
  if (url.pathname !== `/desktop/${name}`) return null;

  return url.toString();
};

export const parseDesktopRelease = (data: unknown): DesktopRelease | null => {
  if (!isRecord(data)) return null;
  if (typeof data.version !== 'string' || !VERSION.test(data.version)) return null;

  const assets: DesktopRelease['assets'] = {};
  for (const assetId of DESKTOP_ASSET_IDS) {
    const fileName = data[assetId];
    if (typeof fileName !== 'string' || fileName.trim() === '') continue;
    const url = toReleaseFileUrl(assetId, fileName);
    if (url) assets[assetId] = url;
  }

  if (Object.keys(assets).length === 0) return null;
  return { version: data.version, assets };
};

export const loadDesktopRelease = async (
  fetchImpl: typeof fetch = fetch,
): Promise<DesktopRelease> => {
  const response = await fetchImpl(DESKTOP_MANIFEST_URL, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`desktop manifest ${response.status}`);
  }
  const data: unknown = await response.json();
  const release = parseDesktopRelease(data);
  if (!release) {
    throw new Error('desktop manifest is invalid');
  }
  return release;
};
