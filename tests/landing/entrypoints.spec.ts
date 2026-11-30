import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';

const root = resolve(__dirname, '../..');
const srcDir = resolve(root, 'src');
const heavyPeers = /^@(unovis|tanstack)\//;

function resolveLocal(spec: string, fromFile: string): string | null {
    let base: string;
    const alias = /^#(admin|landing)\/(.*)$/.exec(spec);
    if (alias) base = resolve(srcDir, alias[1]!, alias[2]!);
    else if (spec.startsWith('.')) base = resolve(dirname(fromFile), spec);
    else return null;
    const candidates = [base, `${base}.ts`, `${base}.vue`, resolve(base, 'index.ts')];
    const hit = candidates.find((c) => /\.(ts|vue)$/.test(c) && existsSync(c));
    if (!hit) throw new Error(`Tidak bisa resolve '${spec}' dari ${fromFile}`);
    return hit;
}

/** Spesifier paket yang dicapai dari `entry`, ditelusuri lewat impor lokal (`#admin/*`, `#landing/*`, relatif). */
function reachableSpecifiers(entry: string): Map<string, string> {
    const found = new Map<string, string>();
    const seen = new Set<string>();
    const queue = [entry];
    const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
    while (queue.length) {
        const file = queue.pop()!;
        if (seen.has(file)) continue;
        seen.add(file);
        for (const [, spec] of readFileSync(file, 'utf8').matchAll(pattern)) {
            const local = resolveLocal(spec!, file);
            if (local) queue.push(local);
            else if (!found.has(spec!)) found.set(spec!, file);
        }
    }
    return found;
}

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
        expect(Object.keys(landing).sort()).toEqual(['SiteFooter', 'SiteLink', 'SiteNav', 'provideSiteLink', 'useSiteLink']);
    });
});
