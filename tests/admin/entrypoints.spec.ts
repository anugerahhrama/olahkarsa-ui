import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const adminDir = resolve(__dirname, '../../src/admin');
const heavyPeers = /^@(unovis|tanstack)\//;

function resolveLocal(spec: string, fromFile: string): string | null {
    let base: string;
    if (spec.startsWith('#admin/')) base = resolve(adminDir, spec.slice('#admin/'.length));
    else if (spec.startsWith('.')) base = resolve(dirname(fromFile), spec);
    else return null;
    const candidates = [base, `${base}.ts`, `${base}.vue`, resolve(base, 'index.ts')];
    const hit = candidates.find((c) => /\.(ts|vue)$/.test(c) && existsSync(c));
    if (!hit) throw new Error(`Tidak bisa resolve '${spec}' dari ${fromFile}`);
    return hit;
}

/** Semua spesifier impor (statis, type, side-effect, dan `import('…')`) yang dicapai dari `entry`. */
function reachableSpecifiers(entry: string): Map<string, string> {
    const found = new Map<string, string>(); // spesifier paket → file yang mengimpornya
    const seen = new Set<string>();
    const queue = [entry];
    const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
    while (queue.length) {
        const file = queue.pop()!;
        if (seen.has(file)) continue;
        seen.add(file);
        for (const [, spec] of readFileSync(file, 'utf8').matchAll(pattern)) {
            const local = resolveLocal(spec, file);
            if (local) queue.push(local);
            else if (!found.has(spec)) found.set(spec, file);
        }
    }
    return found;
}

describe('entry point admin', () => {
    it('@olahkarsa/ui/admin tidak menjangkau Unovis maupun TanStack (peer opsional)', () => {
        const heavy = [...reachableSpecifiers(resolve(adminDir, 'index.ts'))]
            .filter(([spec]) => heavyPeers.test(spec))
            .map(([spec, file]) => `${spec} ← ${file.replace(adminDir, 'src/admin')}`);
        expect(heavy).toEqual([]);
    });

    it('penelusur impor memang mendeteksi peer berat di subpath', () => {
        const charts = [...reachableSpecifiers(resolve(adminDir, 'charts.ts')).keys()];
        const table = [...reachableSpecifiers(resolve(adminDir, 'table.ts')).keys()];
        expect(charts).toContain('@unovis/vue');
        expect(table).toContain('@tanstack/vue-table');
    });

    it('subpath mengekspor komponen yang dipindah', async () => {
        const charts = await import('#admin/charts');
        const table = await import('#admin/table');
        expect(Object.keys(charts).sort()).toEqual(['AdminDonutChart', 'AdminOverviewChart']);
        expect(Object.keys(table).sort()).toEqual(['AdminDataTable', 'columnLabel', 'downloadCsv', 'pageCount', 'pageRangeText', 'toCsv', 'valueUpdater']);
    });

    it('inti tidak lagi mengekspor komponen chart Unovis dan tabel', async () => {
        const core = await import('#admin/index');
        for (const name of ['AdminDataTable', 'AdminDonutChart', 'AdminOverviewChart', 'valueUpdater']) {
            expect(core).not.toHaveProperty(name);
        }
        expect(core).toHaveProperty('AdminGoalProgress');
    });
});
