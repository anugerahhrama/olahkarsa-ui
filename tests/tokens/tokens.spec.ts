import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const tailwindDir = dirname(require.resolve('tailwindcss/index.css'));
const tokensPath = resolve(__dirname, '../../src/tokens.css');

/** Compile tokens.css seperti di app: `@import 'tailwindcss'` lalu tokens. */
async function build(candidates: string[]): Promise<string> {
    const compiler = await compile(
        "@import 'tailwindcss';\n@import '@olahkarsa/ui/tokens.css';",
        {
            base: tailwindDir,
            loadStylesheet: async (id: string) => {
                const path =
                    id === 'tailwindcss'
                        ? resolve(tailwindDir, 'index.css')
                        : tokensPath;
                return {
                    path,
                    base: dirname(path),
                    content: await readFile(path, 'utf8'),
                };
            },
        },
    );
    return compiler.build(candidates);
}

/** Ambil isi rule untuk satu selector kelas (tanpa varian). */
function rule(css: string, className: string): string {
    const escaped = className.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const match = css.match(new RegExp(`\\.${escaped}\\s*\\{([^}]*)\\}`));
    return match?.[1] ?? '';
}

describe('tokens.css v0.2', () => {
    let css = '';

    beforeAll(async () => {
        css = await build([
            'bg-brand-action',
            'text-brand-deep',
            'bg-brand-sky',
            'bg-brand-accent',
            'bg-brand-hover',
            'bg-brand-pressed',
            'bg-brand-gradient',
            'text-display',
            'text-heading',
            'text-body',
            'font-light',
            'max-w-content',
            'py-section',
            'p-card',
            'container-page',
            'section-y',
            'rounded-xl',
        ]);
    });

    it('palet D-11 tersedia sebagai variabel tema', () => {
        expect(css).toContain('--color-brand-action: #0047c2');
        expect(css).toContain('--color-brand-deep: #003875');
        expect(css).toContain('--color-brand-sky: #38bdf8');
        expect(css).toContain('--color-brand-accent: #ffb800');
        expect(css).toContain('--color-brand-glow: #e8f3ff');
        expect(rule(css, 'bg-brand-action')).toContain(
            'var(--color-brand-action)',
        );
    });

    it('brand-hover/pressed jadi alias ke palet baru', () => {
        expect(rule(css, 'bg-brand-hover')).toContain(
            'var(--color-brand-action)',
        );
        expect(rule(css, 'bg-brand-pressed')).toContain(
            'var(--color-brand-deep)',
        );
    });

    it('gradasi logo tetap memakai #004AFF', () => {
        expect(css).toContain('--color-brand-logo-end: #004aff');
        expect(rule(css, 'bg-brand-gradient')).toContain(
            'var(--color-brand-logo-end)',
        );
    });

    it('tipografi D-16 membawa weight dan tracking dalam satu kelas', () => {
        const display = rule(css, 'text-display');
        expect(display).toContain('var(--text-display)');
        expect(display).toContain('--text-display--font-weight');
        expect(display).toContain('--text-display--letter-spacing');
        expect(css).toContain('--text-display--font-weight: 500');
        expect(css).toContain('--text-body--font-weight: 300');
        expect(rule(css, 'font-light')).toContain('font-weight');
    });

    it('whitespace D-13 tersedia', () => {
        expect(css).toContain('--container-content: 80rem');
        expect(rule(css, 'max-w-content')).toContain(
            'var(--container-content)',
        );
        expect(rule(css, 'py-section')).toContain('var(--spacing-section)');
        expect(rule(css, 'p-card')).toContain('var(--spacing-card)');
    });

    it('container-page dan section-y responsif di md', () => {
        expect(rule(css, 'container-page')).toContain(
            'var(--container-content)',
        );
        expect(rule(css, 'section-y')).toContain('var(--spacing-section)');
        expect(css).toMatch(
            /@media \(width >= 48rem\)\s*\{\s*padding-inline: var\(--spacing-gutter-md\)/,
        );
        expect(css).toMatch(
            /@media \(width >= 48rem\)\s*\{\s*padding-block: var\(--spacing-section-md\)/,
        );
    });

    it('tema landing D-15 mengganti variabel shadcn', () => {
        const landing = css.match(/\.theme-landing\s*\{([^}]*)\}/)?.[1] ?? '';
        expect(landing).toContain('--primary: var(--color-brand-action)');
        expect(landing).toContain('--radius: 0.875rem');
        expect(rule(css, 'rounded-xl')).toContain('calc(var(--radius) + 4px)');
        expect(css).toContain('0 4px 6px rgb(0 70 190 / 0.32)');
    });

    it('kartu kaca data-surface=glass di tema landing', () => {
        const glass = /\.theme-landing \[data-slot=['"]card['"]\]\[data-surface=['"]glass['"]\]/;
        const base = css.match(new RegExp(`${glass.source}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
        const hover = css.match(new RegExp(`${glass.source}:hover\\s*\\{([^}]*)\\}`))?.[1] ?? '';
        expect(base).toContain('backdrop-filter: blur(8px)');
        expect(base).toContain('inset 0 4px 24px var(--color-brand-glow)');
        expect(hover).toContain('inset 0 4px 28px var(--color-brand-border)');
    });

    it('theme-landing-inverse membalik variabel tanpa mengubah :root', () => {
        const inverse =
            css.match(/\.theme-landing-inverse\s*\{([^}]*)\}/)?.[1] ?? '';
        expect(inverse).toContain('--primary: #ffffff');
        expect(inverse).toContain(
            '--primary-foreground: var(--color-brand-deep)',
        );
        expect(inverse).toContain('--ring: var(--color-brand-sky)');
        const root = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
        expect(root).toContain('--primary: var(--color-brand-action)');
    });

    it('animasi kontur ContourHero (satu-satunya animasi landing)', async () => {
        const out = await build(['animate-contour-draw', 'motion-safe:animate-contour-draw']);
        expect(rule(out, 'animate-contour-draw')).toContain('var(--animate-contour-draw)');
        expect(out).toContain('--animate-contour-draw: contour-draw 2.4s');
        expect(out).toMatch(/@keyframes contour-draw\s*\{[^]*stroke-dashoffset: 0/);
        expect(out).toContain('prefers-reduced-motion: no-preference');
    });
});
