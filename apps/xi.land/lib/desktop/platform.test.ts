import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  detectOsFromSignals,
  isHandheldClient,
  resolveMacArch,
  suggestedAsset,
} from './platform.ts';

describe('detectOsFromSignals', () => {
  it('отличает Windows, macOS и остальное', () => {
    assert.equal(detectOsFromSignals({ platform: 'Windows', userAgent: '' }), 'windows');
    assert.equal(detectOsFromSignals({ platform: 'MacIntel', userAgent: '' }), 'mac');
    assert.equal(
      detectOsFromSignals({ platform: 'Linux', userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }),
      'other',
    );
  });
});

describe('resolveMacArch', () => {
  it('верит Client Hints и видеокарте, когда они сходятся', () => {
    assert.equal(
      resolveMacArch({ architecture: 'arm', bitness: '64', renderer: 'Apple M3' }),
      'arm64',
    );
    assert.equal(
      resolveMacArch({ architecture: 'x86', bitness: '64', renderer: 'Intel(R) Iris' }),
      'x64',
    );
  });

  it('не выбирает архитектуру по одному User-Agent и при споре сигналов', () => {
    assert.equal(resolveMacArch({ renderer: 'Apple GPU' }), 'arm64');
    assert.equal(resolveMacArch({ architecture: 'arm', renderer: 'Intel Iris' }), null);
    assert.equal(resolveMacArch({ architecture: 'x86', bitness: '32', renderer: '' }), null);
    assert.equal(resolveMacArch({}), null);
  });
});

describe('isHandheldClient', () => {
  it('считает телефон мобильным, а обычный Mac — нет', () => {
    assert.equal(
      isHandheldClient({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' }),
      true,
    );
    assert.equal(
      isHandheldClient({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        coarsePointer: false,
        maxTouchPoints: 0,
      }),
      false,
    );
    assert.equal(
      isHandheldClient({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        coarsePointer: true,
        maxTouchPoints: 5,
      }),
      true,
    );
  });
});

describe('suggestedAsset', () => {
  it('не назначает сборку Mac, пока процессор неизвестен', () => {
    assert.equal(suggestedAsset('windows', null), 'windows_x64');
    assert.equal(suggestedAsset('mac', 'arm64'), 'mac_arm64');
    assert.equal(suggestedAsset('mac', null), null);
    assert.equal(suggestedAsset('other', null), null);
  });
});
