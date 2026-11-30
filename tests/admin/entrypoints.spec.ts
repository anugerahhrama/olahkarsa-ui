import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reachableSpecifiers } from '../helpers/import-graph';

const adminDir = resolve(__dirname, '../../src/admin');
const heavyPeers = /^@(unovis|tanstack)\//;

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
