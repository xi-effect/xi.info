import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseDesktopRelease, toReleaseFileUrl } from './release.ts';

describe('toReleaseFileUrl', () => {
  it('собирает адрес только внутри каталога desktop', () => {
    assert.equal(
      toReleaseFileUrl('windows_x64', 'Sovlium-Setup-0.1.1.exe'),
      'https://releases.sovlium.ru/desktop/Sovlium-Setup-0.1.1.exe',
    );
    assert.equal(
      toReleaseFileUrl('mac_arm64', 'sovlium-0.1.8-arm64.dmg'),
      'https://releases.sovlium.ru/desktop/sovlium-0.1.8-arm64.dmg',
    );
  });

  it('отклоняет обход каталога, чужой адрес и неверное расширение', () => {
    assert.equal(toReleaseFileUrl('windows_x64', '../secret.exe'), null);
    assert.equal(toReleaseFileUrl('windows_x64', 'foo/bar.exe'), null);
    assert.equal(toReleaseFileUrl('windows_x64', 'foo.exe?next=https://evil.example'), null);
    assert.equal(toReleaseFileUrl('mac_arm64', 'sovlium-arm64.exe'), null);
    assert.equal(toReleaseFileUrl('windows_x64', 'https://evil.example/sovlium.exe'), null);
    assert.equal(toReleaseFileUrl('windows_x64', 'sovlium.dmg'), null);
  });

  it('не принимает абсолютный адрес и пробелы вокруг имени', () => {
    assert.equal(toReleaseFileUrl('mac_arm64', ' https://releases.sovlium.ru/desktop/a.dmg'), null);
    assert.equal(toReleaseFileUrl('windows_x64', ' sovlium.exe'), null);
  });
});

describe('parseDesktopRelease', () => {
  it('принимает согласованный манифест', () => {
    const release = parseDesktopRelease({
      version: '0.1.8',
      windows_x64: 'sovlium-0.1.8-x64-setup.exe',
      mac_arm64: 'sovlium-0.1.8-arm64.dmg',
      mac_x64: 'sovlium-0.1.8-x64.dmg',
    });

    assert.deepEqual(release, {
      version: '0.1.8',
      assets: {
        windows_x64: 'https://releases.sovlium.ru/desktop/sovlium-0.1.8-x64-setup.exe',
        mac_arm64: 'https://releases.sovlium.ru/desktop/sovlium-0.1.8-arm64.dmg',
        mac_x64: 'https://releases.sovlium.ru/desktop/sovlium-0.1.8-x64.dmg',
      },
    });
  });

  it('кладёт Mac-сборку по архитектуре в имени файла, если ключ манифеста перепутан', () => {
    const release = parseDesktopRelease({
      version: '0.1.1',
      windows_x64: 'Sovlium-Setup-0.1.1.exe',
      mac_arm64: 'Sovlium-0.1.1-mac-x64.dmg',
      mac_x64: 'Sovlium-0.1.1-mac-arm64.dmg',
    });

    assert.equal(
      release?.assets.mac_arm64,
      'https://releases.sovlium.ru/desktop/Sovlium-0.1.1-mac-arm64.dmg',
    );
    assert.equal(
      release?.assets.mac_x64,
      'https://releases.sovlium.ru/desktop/Sovlium-0.1.1-mac-x64.dmg',
    );
  });

  it('отклоняет пустой и повреждённый манифест', () => {
    assert.equal(parseDesktopRelease(null), null);
    assert.equal(parseDesktopRelease({ version: 'beta', windows_x64: 'sovlium.exe' }), null);
    assert.equal(parseDesktopRelease({ version: '1.0.0' }), null);
  });
});
