import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const tailwindDir = dirname(require.resolve('tailwindcss/index.css'));

describe('admin.css — tipografi admin lebih ringan (D-22 weight, D-23 ukuran)', () => {
    it('memetakan ulang --font-weight-* hanya di body yang memuat AdminShell', async () => {
        const css = await readFile(resolve(__dirname, '../../src/admin.css'), 'utf8');
        const block = /body:has\(\[data-slot='sidebar-wrapper'\]\)\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
        expect(block).toMatch(/--font-weight-medium:\s*400/);
        expect(block).toMatch(/--font-weight-semibold:\s*500/);
        expect(block).toMatch(/--font-weight-bold:\s*600/);
    });

    it('ukuran teks turun setengah tingkat: sm 13px, xs 11px, 2xl 20px', async () => {
        const css = await readFile(resolve(__dirname, '../../src/admin.css'), 'utf8');
        const block = /body:has\(\[data-slot='sidebar-wrapper'\]\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
        expect(block).toMatch(/--text-xs:\s*0\.6875rem/);
        expect(block).toMatch(/--text-sm:\s*0\.8125rem/);
        expect(block).toMatch(/--text-base:\s*0\.875rem/);
        expect(block).toMatch(/--text-2xl:\s*1\.25rem/);
        expect(block).toMatch(/--text-sm--line-height:/);
    });

    it('utility font-* & text-* Tailwind membaca variabel tema (asumsi yang dipakai pemetaan ulang)', async () => {
        const compiler = await compile("@import 'tailwindcss';", {
            base: tailwindDir,
            loadStylesheet: async (id, base) => {
                const path = id === 'tailwindcss' ? resolve(tailwindDir, 'index.css') : resolve(base, id);
                return { path, base: dirname(path), content: await readFile(path, 'utf8') };
            },
        });
        const out = compiler.build(['font-medium', 'font-semibold', 'text-sm']);
        expect(out).toMatch(/\.text-sm\s*\{[^}]*font-size:\s*var\(--text-sm\)/);
        expect(out).toMatch(/\.font-medium\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\)/);
        expect(out).toMatch(/\.font-semibold\s*\{[^}]*font-weight:\s*var\(--font-weight-semibold\)/);
    });
});
