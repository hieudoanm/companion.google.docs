import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const readPackageFile = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8');

describe('build packaging configuration', () => {
  it('enables coverage thresholds in the unit-test script', () => {
    const packageJson = JSON.parse(readPackageFile('package.json')) as {
      scripts: Record<string, string | undefined>;
    };

    expect(packageJson.scripts.test).toBe('vitest run --coverage');
    expect(packageJson.scripts['test:coverage']).toBe('vitest run --coverage');
  });

  it('builds only the background and content entries', () => {
    const viteConfig = readPackageFile('vite.config.mts');
    const makefile = readPackageFile('Makefile');

    expect(viteConfig).toContain('src/content/index.ts');
    expect(viteConfig).toContain('src/background/index.ts');
    expect(viteConfig).not.toContain('popup.html');
    expect(makefile).not.toContain('popup.html');
    expect(makefile).not.toContain('$(BUILD)/ui');
  });

  it('uses the Google Docs Companion product and artifact names', () => {
    const makefile = readPackageFile('Makefile');
    expect(makefile).toContain('NAME = google-docs-companion');

    for (const version of ['v2', 'v3']) {
      const manifest = JSON.parse(
        readPackageFile(`public/manifest/${version}/manifest.json`)
      ) as {
        name?: string;
        action?: unknown;
        browser_action?: unknown;
        browser_specific_settings?: { gecko?: { id?: string } };
      };
      expect(manifest.name).toBe('Google Docs Companion');
      expect(manifest.action).toBeUndefined();
      expect(manifest.browser_action).toBeUndefined();
      expect(manifest.browser_specific_settings?.gecko?.id).toBe(
        'google-docs-companion@hieudoanm.github.io'
      );
    }
  });

  it('isolates TypeScript and Safari build ownership', () => {
    const rootMakefile = readPackageFile('../Makefile');
    const typescriptMakefile = readPackageFile('Makefile');
    const swiftMakefile = readPackageFile('../swift/Makefile');

    expect(rootMakefile).toContain('$(MAKE) -C $(TYPESCRIPT_DIR) build');
    expect(rootMakefile).toContain('$(MAKE) -C $(TYPESCRIPT_DIR) package');
    expect(rootMakefile).toContain('$(MAKE) -C $(SWIFT_DIR) safari');
    expect(rootMakefile).not.toContain('ENTRY=content');
    expect(typescriptMakefile).toContain('ARTIFACTS = ../download');
    expect(typescriptMakefile).not.toContain('xcodebuild');
    expect(swiftMakefile).toContain('TYPESCRIPT_DIR = ../typescript');
    expect(swiftMakefile).toContain('GoogleDocsCompanion.xcodeproj');
  });
});
