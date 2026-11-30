import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reachableSpecifiers } from '../helpers/import-graph';
import pkg from '../../package.json';

const root = resolve(__dirname, '../..');
const srcDir = resolve(root, 'src');
const heavyPeers = /^@(unovis|tanstack)\//;

describe('entry point landing', () => {
    it('export ./landing dan ./landing.css menunjuk file yang ada', () => {
        const exports = pkg.exports as Record<string, string>;
        expect(existsSync(resolve(root, exports['./landing']!))).toBe(true);
        expect(existsSync(resolve(root, exports['./landing.css']!))).toBe(true);
    });

    it('landing.css memindai komponen landing dan primitif yang dipakai ulang', () => {
        const css = readFileSync(resolve(srcDir, 'landing.css'), 'utf8');
        expect(css).toContain('@source "./landing"');
        expect(css).toContain('@source "./admin/ui"');
    });

    it('@olahkarsa/ui/landing tidak menjangkau Unovis maupun TanStack', () => {
        const heavy = [...reachableSpecifiers(resolve(srcDir, 'landing/index.ts'))]
            .filter(([spec]) => heavyPeers.test(spec))
            .map(([spec, file]) => `${spec} ← ${file.replace(srcDir, 'src')}`);
        expect(heavy).toEqual([]);
    });

    it('mengekspor komponen dan helper tautan', async () => {
        const landing = await import('#landing/index');
        expect(Object.keys(landing).sort()).toEqual(['ContentCard', 'ContourHero', 'HighlightCard', 'SiteFooter', 'SiteLink', 'SiteNav', 'contourPaths', 'provideSiteLink', 'useSiteLink']);
    });
});
