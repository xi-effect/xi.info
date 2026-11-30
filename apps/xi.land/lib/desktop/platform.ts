import type { DesktopAssetId } from './release';

export type DesktopOs = 'windows' | 'mac' | 'other';
export type MacArch = 'arm64' | 'x64';

export type DesktopPlatform = {
  os: DesktopOs;
  /** null — процессор Mac не удалось определить без догадки. */
  macArch: MacArch | null;
  /** Телефон или планшет: установщик для этого устройства не предлагаем. */
  mobile: boolean;
};

type HighEntropyHints = {
  architecture?: string;
  bitness?: string;
  platform?: string;
};

type UserAgentData = {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<HighEntropyHints>;
};

export const detectOsFromSignals = (signals: {
  platform?: string | null;
  userAgent?: string | null;
}): DesktopOs => {
  const platform = (signals.platform ?? '').toLowerCase();
  const userAgent = (signals.userAgent ?? '').toLowerCase();
  if (platform.includes('win') || userAgent.includes('windows')) return 'windows';
  if (platform.includes('mac') || userAgent.includes('mac os')) return 'mac';
  return 'other';
};

/** Подсказки Client Hints. «arm» / «x86» — значения спецификации, не строка User-Agent. */
export const archFromClientHints = (
  architecture?: string | null,
  bitness?: string | null,
): MacArch | null => {
  const arch = (architecture ?? '').toLowerCase();
  if (!arch) return null;
  if (arch.includes('arm')) return 'arm64';
  if (bitness === '32') return null;
  if (arch === 'x86' || arch === 'x86_64' || arch === 'amd64' || arch.includes('x64')) return 'x64';
  return null;
};

/**
 * Видеокарта даёт второй сигнал, независимый от User-Agent.
 * Intel / AMD / NVIDIA на Mac — это машины Intel. Apple M / Apple GPU — Apple Silicon.
 */
export const archFromRenderer = (renderer?: string | null): MacArch | null => {
  const value = (renderer ?? '').toLowerCase();
  if (!value) return null;
  const appleSilicon = /apple\s+m\d|apple gpu|apple silicon/.test(value);
  const intelEra = /intel|amd|radeon|nvidia|geforce/.test(value);
  if (appleSilicon === intelEra) return null;
  return appleSilicon ? 'arm64' : 'x64';
};

/** Если сигналы спорят, архитектуру не выбираем — пользователь укажет её сам. */
export const resolveMacArch = (hints: {
  architecture?: string | null;
  bitness?: string | null;
  renderer?: string | null;
}): MacArch | null => {
  const fromHints = archFromClientHints(hints.architecture, hints.bitness);
  const fromGpu = archFromRenderer(hints.renderer);
  if (fromHints && fromGpu && fromHints !== fromGpu) return null;
  return fromHints ?? fromGpu;
};

export const isHandheldClient = (signals: {
  userAgent?: string | null;
  coarsePointer?: boolean;
  maxTouchPoints?: number;
}): boolean => {
  const userAgent = (signals.userAgent ?? '').toLowerCase();
  if (/android|iphone|ipod|webos|blackberry|iemobile|opera mini/.test(userAgent)) return true;
  if (/\bmobile\b/.test(userAgent)) return true;
  return Boolean(signals.coarsePointer && (signals.maxTouchPoints ?? 0) > 1);
};

export const suggestedAsset = (os: DesktopOs, macArch: MacArch | null): DesktopAssetId | null => {
  if (os === 'windows') return 'windows_x64';
  if (os !== 'mac') return null;
  if (macArch === 'arm64') return 'mac_arm64';
  if (macArch === 'x64') return 'mac_x64';
  return null;
};

const rendererString = (): string => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    if (!gl) return '';
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debug) return '';
    const value = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
};

export const detectDesktopPlatform = async (): Promise<DesktopPlatform> => {
  if (typeof navigator === 'undefined') return { os: 'other', macArch: null, mobile: false };

  const uaData = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData;
  let hints: HighEntropyHints = {};
  if (uaData?.getHighEntropyValues) {
    try {
      hints = await uaData.getHighEntropyValues(['architecture', 'bitness', 'platform']);
    } catch {
      hints = {};
    }
  }

  const os = detectOsFromSignals({
    platform: hints.platform || uaData?.platform || navigator.platform,
    userAgent: navigator.userAgent,
  });
  const mobile = isHandheldClient({
    userAgent: navigator.userAgent,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    maxTouchPoints: navigator.maxTouchPoints,
  });

  if (os !== 'mac') return { os, macArch: null, mobile };

  return {
    os,
    macArch: resolveMacArch({
      architecture: hints.architecture,
      bitness: hints.bitness,
      renderer: rendererString(),
    }),
    mobile,
  };
};
