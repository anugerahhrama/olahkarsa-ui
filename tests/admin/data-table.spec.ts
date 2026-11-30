import { AdminDataTable, type AdminColumnDef, type AdminTableState } from '#admin/table';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

interface Post {
    id: number;
    title: string;
    views: number;
}

const columns: AdminColumnDef<Post>[] = [
    { accessorKey: 'title', header: 'Judul' },
    { accessorKey: 'views', header: 'Dilihat' },
    { id: 'aksi', header: 'Aksi', enableSorting: false, cell: () => '…' },
];

const posts: Post[] = Array.from({ length: 23 }, (_, i) => ({ id: i + 1, title: `Berita ${String(i + 1).padStart(2, '0')}`, views: (i * 7) % 23 }));

// `mount` tidak bisa menginstansiasi generic SFC (T jatuh ke unknown), jadi props tidak diketik di sini.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mountTable = (options: { props: Record<string, unknown>; slots?: Record<string, string>; attachTo?: Element }) => mount(AdminDataTable as any, options);

const firstCells = (w: ReturnType<typeof mount>) => w.findAll('[data-testid="table-row"]').map((r) => r.find('td').text());
const range = (w: ReturnType<typeof mount>) => w.find('[data-testid="table-range"]').text();

describe('AdminDataTable mode client', () => {
    it('paginate lokal: 10 baris per halaman, next/prev', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        expect(w.findAll('[data-testid="table-row"]')).toHaveLength(10);
        expect(range(w)).toBe('1–10 dari 23');
        expect(w.find('[data-testid="page-prev"]').attributes('disabled')).toBeDefined();
        await w.find('[data-testid="page-next"]').trigger('click');
        expect(range(w)).toBe('11–20 dari 23');
        expect(firstCells(w)[0]).toBe('Berita 11');
        await w.find('[data-testid="page-next"]').trigger('click');
        expect(w.findAll('[data-testid="table-row"]')).toHaveLength(3);
        expect(w.find('[data-testid="page-next"]').attributes('disabled')).toBeDefined();
        await w.find('[data-testid="page-prev"]').trigger('click');
        expect(range(w)).toBe('11–20 dari 23');
    });

    it('klik header mengurutkan dan mengatur aria-sort; kolom enableSorting:false tidak bisa diurutkan', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        const th = () => w.findAll('th')[0]!;
        expect(th().attributes('aria-sort')).toBe('none');
        expect(w.find('[data-testid="sort-aksi"]').exists()).toBe(false);
        expect(w.findAll('th')[2]!.attributes('aria-sort')).toBeUndefined();

        await w.find('[data-testid="sort-title"]').trigger('click');
        expect(th().attributes('aria-sort')).toBe('ascending');
        expect(firstCells(w)[0]).toBe('Berita 01');
        await w.find('[data-testid="sort-title"]').trigger('click');
        expect(th().attributes('aria-sort')).toBe('descending');
        expect(firstCells(w)[0]).toBe('Berita 23');
    });

    it('pencarian global menyaring baris dan kembali ke halaman 1', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        await w.find('[data-testid="page-next"]').trigger('click');
        await w.find('[data-testid="table-search"]').setValue('Berita 2');
        await nextTick();
        expect(firstCells(w)).toEqual(['Berita 20', 'Berita 21', 'Berita 22', 'Berita 23']);
        expect(range(w)).toBe('1–4 dari 4');
    });

    it('ganti page size kembali ke halaman 1', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        await w.find('[data-testid="page-next"]').trigger('click');
        (w.vm as unknown as { setPageSize: (n: number) => void }).setPageSize(25);
        await nextTick();
        expect(range(w)).toBe('1–23 dari 23');
        expect(w.findAll('[data-testid="table-row"]')).toHaveLength(23);
    });
});

describe('AdminDataTable mode server', () => {
    afterEach(() => vi.useRealTimers());

    const page = posts.slice(0, 10);

    it('klik header & next memancarkan update:state tanpa mengurutkan/memotong data lokal', async () => {
        const w = mountTable({ props: { columns, data: page, mode: 'server', total: 23 } });
        expect(range(w)).toBe('1–10 dari 23');

        await w.find('[data-testid="sort-title"]').trigger('click');
        await w.find('[data-testid="sort-title"]').trigger('click');
        const sortEvt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(sortEvt.sorting).toEqual([{ id: 'title', desc: true }]);
        // Urutan lokal tetap (sortir lokal desc akan menaruh "Berita 10" di atas).
        expect(firstCells(w)[0]).toBe('Berita 01');

        await w.find('[data-testid="page-next"]').trigger('click');
        const pageEvt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(pageEvt.pagination).toEqual({ pageIndex: 1, pageSize: 10 });
        expect(w.findAll('[data-testid="table-row"]')).toHaveLength(10);
    });

    it('total menentukan halaman terakhir', () => {
        const w = mountTable({
            props: { columns, data: posts.slice(20), mode: 'server', total: 23, state: { pagination: { pageIndex: 2, pageSize: 10 } } },
        });
        expect(range(w)).toBe('21–23 dari 23');
        expect(w.find('[data-testid="page-next"]').attributes('disabled')).toBeDefined();
        expect(w.find('[data-testid="page-prev"]').attributes('disabled')).toBeUndefined();
    });

    it('pencarian dipancarkan setelah debounce 300 ms dengan pageIndex 0', async () => {
        vi.useFakeTimers();
        const w = mountTable({
            props: { columns, data: page, mode: 'server', total: 23, state: { pagination: { pageIndex: 1, pageSize: 10 } } },
        });
        await w.find('[data-testid="table-search"]').setValue('rapat');
        expect(w.emitted('update:state')).toBeUndefined();
        await vi.advanceTimersByTimeAsync(300);
        const evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(evt.globalFilter).toBe('rapat');
        expect(evt.pagination.pageIndex).toBe(0);
    });

    it('state dari app disinkronkan', async () => {
        const w = mountTable({ props: { columns, data: page, mode: 'server', total: 23 } });
        await w.setProps({ state: { globalFilter: 'abc', pagination: { pageIndex: 1, pageSize: 10 } } });
        expect((w.find('[data-testid="table-search"]').element as HTMLInputElement).value).toBe('abc');
        expect(range(w)).toBe('11–20 dari 23');
    });
});

describe('AdminDataTable tampilan', () => {
    it('loading → skeleton & aria-busy, tombol halaman nonaktif', () => {
        const w = mountTable({ props: { columns, data: posts, loading: true } });
        expect(w.findAll('[data-testid="table-skeleton"]')).toHaveLength(10);
        expect(w.find('[data-testid="table-row"]').exists()).toBe(false);
        expect(w.attributes('aria-busy')).toBe('true');
        expect(w.find('[data-testid="page-next"]').attributes('disabled')).toBeDefined();
    });

    it('data kosong → emptyText, slot #empty menggantinya', () => {
        const w = mountTable({ props: { columns, data: [], emptyText: 'Belum ada berita.' } });
        expect(w.find('[data-testid="table-empty"]').text()).toBe('Belum ada berita.');
        expect(w.find('[data-testid="table-empty"]').attributes('colspan')).toBe('3');
        expect(range(w)).toBe('0 dari 0');
        const w2 = mountTable({ props: { columns, data: [] }, slots: { empty: 'Kosong!' } });
        expect(w2.find('[data-testid="table-empty"]').text()).toBe('Kosong!');
    });

    it('slot #cell-<id> merender sel dengan row & value', () => {
        const w = mountTable({
            props: { columns, data: posts.slice(0, 2) },
            slots: { 'cell-views': `<template #cell-views="{ row, value }"><b class="v">{{ row.id }}:{{ value }}</b></template>` },
        });
        expect(w.findAll('b.v').map((b) => b.text())).toEqual(['1:0', '2:7']);
    });

    it('labels & searchable=false', () => {
        const w = mountTable({ props: { columns, data: posts, searchable: false, labels: { of: 'of', next: 'Next' } } });
        expect(w.find('[data-testid="table-search"]').exists()).toBe(false);
        expect(range(w)).toBe('1–10 of 23');
        expect(w.find('[data-testid="page-next"]').attributes('aria-label')).toBe('Next');
    });
});

describe('AdminDataTable seleksi baris', () => {
    const rowKey = (p: Post) => String(p.id);
    const checkbox = (w: ReturnType<typeof mount>, testid: string, i = 0) => w.findAll(`[data-testid="${testid}"]`)[i]!;

    it('pilih baris → update:selection berisi id, bulk toolbar & slot menerima baris', async () => {
        const w = mountTable({
            props: { columns, data: posts, selectable: true, rowKey },
            slots: { 'bulk-actions': `<template #bulk-actions="{ rows, ids, count }"><i class="bulk">{{ count }}|{{ ids.join(',') }}|{{ rows.map(r => r.title).join(',') }}</i></template>` },
        });
        expect(w.find('[data-testid="table-bulk"]').exists()).toBe(false);
        await checkbox(w, 'select-row', 1).trigger('click');
        expect(w.emitted('update:selection')!.at(-1)![0]).toEqual({ '2': true });
        expect(w.find('[data-testid="table-bulk"]').text()).toContain('1 dipilih');
        expect(w.find('i.bulk').text()).toBe('1|2|Berita 02');
        expect(w.findAll('[data-testid="table-row"]')[1]!.attributes('data-state')).toBe('selected');
    });

    it('pilih semua hanya di halaman aktif; status indeterminate; batal pilih', async () => {
        const w = mountTable({ props: { columns, data: posts, selectable: true, rowKey } });
        await checkbox(w, 'select-row', 0).trigger('click');
        expect(checkbox(w, 'select-all').attributes('data-state')).toBe('indeterminate');
        await checkbox(w, 'select-all').trigger('click');
        expect(Object.keys(w.emitted('update:selection')!.at(-1)![0] as object)).toHaveLength(10);
        expect(checkbox(w, 'select-all').attributes('data-state')).toBe('checked');
        await w.find('[data-testid="table-clear-selection"]').trigger('click');
        expect(w.emitted('update:selection')!.at(-1)![0]).toEqual({});
        expect(w.find('[data-testid="table-bulk"]').exists()).toBe(false);
    });

    it('mode server: seleksi dari v-model bertahan saat data halaman berganti', async () => {
        const w = mountTable({ props: { columns, data: posts.slice(0, 10), mode: 'server', total: 23, selectable: true, rowKey, selection: { '3': true, '15': true } } });
        expect(w.find('[data-testid="table-bulk"]').text()).toContain('2 dipilih');
        expect(w.findAll('[data-testid="table-row"]')[2]!.attributes('data-state')).toBe('selected');
        await w.setProps({ data: posts.slice(10, 20) });
        expect(w.findAll('[data-testid="table-row"]')[4]!.attributes('data-state')).toBe('selected');
        expect(w.find('[data-testid="table-bulk"]').text()).toContain('2 dipilih');
    });
});

describe('AdminDataTable aksi, expand, klik baris', () => {
    it('a11y: rowLabel membedakan label kontrol per baris dan memberi nama baris yang bisa diklik', () => {
        const w = mountTable({
            props: { columns, data: posts.slice(0, 2), selectable: true, rowLabel: (p: Post) => p.title, onRowClick: () => {} },
            slots: { 'row-actions': '<span>Edit</span>' },
        });
        const title = posts[0]!.title;
        expect(w.find('[data-testid="select-row"]').attributes('aria-label')).toBe(`Pilih baris: ${title}`);
        expect(w.find('[data-testid="row-actions"]').attributes('aria-label')).toBe(`Aksi: ${title}`);
        expect(w.find('[data-testid="table-row"]').attributes('aria-label')).toBe(title);
    });

    it('slot #row-actions menambah kolom tombol ⋯ di setiap baris', () => {
        const w = mountTable({ props: { columns, data: posts.slice(0, 3) }, slots: { 'row-actions': '<span>Edit</span>' } });
        expect(w.findAll('[data-testid="row-actions"]')).toHaveLength(3);
        expect(w.findAll('th')).toHaveLength(4);
        expect(w.findAll('th').at(-1)!.text()).toBe('Aksi');
    });

    it('slot #expanded: chevron membuka panel detail; canExpand menyembunyikan chevron', async () => {
        const w = mountTable({
            props: { columns, data: posts.slice(0, 3), canExpand: (p: Post) => p.id !== 2 },
            slots: { expanded: `<template #expanded="{ row }"><p class="detail">Detail {{ row.title }}</p></template>` },
        });
        const toggles = w.findAll('[data-testid="row-expand"]');
        expect(toggles).toHaveLength(3);
        expect((toggles[1]!.element as HTMLElement).style.display).toBe('none');
        await toggles[0]!.trigger('click');
        expect(w.find('p.detail').text()).toBe('Detail Berita 01');
        expect(w.find('[data-testid="row-detail"] td').attributes('colspan')).toBe('4');
        expect(w.findAll('[data-testid="row-expand"]')[0]!.attributes('aria-expanded')).toBe('true');
        await w.findAll('[data-testid="row-expand"]')[0]!.trigger('click');
        expect(w.find('p.detail').exists()).toBe(false);
    });

    it('@row-click: klik/Enter memicu; klik checkbox & tombol diabaikan', async () => {
        const onRowClick = vi.fn();
        const w = mountTable({ props: { columns, data: posts.slice(0, 3), selectable: true, onRowClick }, slots: { 'row-actions': '<span>Edit</span>' } });
        const row = w.findAll('[data-testid="table-row"]')[1]!;
        expect(row.attributes('tabindex')).toBe('0');
        await row.findAll('td')[1]!.trigger('click');
        expect(onRowClick).toHaveBeenLastCalledWith(posts[1]);
        await row.trigger('keydown', { key: 'Enter' });
        expect(onRowClick).toHaveBeenCalledTimes(2);
        await row.find('[data-testid="select-row"]').trigger('click');
        await row.find('[data-testid="row-actions"]').trigger('click');
        expect(onRowClick).toHaveBeenCalledTimes(2);
    });

    it('tanpa @row-click baris tidak fokusable', () => {
        const w = mountTable({ props: { columns, data: posts.slice(0, 1) } });
        expect(w.find('[data-testid="table-row"]').attributes('tabindex')).toBeUndefined();
    });
});

describe('AdminDataTable sortir lengkap, navigasi, kepadatan', () => {
    it('kolom angka juga mulai naik; klik ketiga menghapus urutan', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        const views = () => w.findAll('[data-testid="table-row"]').map((r) => Number(r.findAll('td')[1]!.text()));
        await w.find('[data-testid="sort-views"]').trigger('click');
        expect(views()[0]).toBe(0);
        await w.find('[data-testid="sort-views"]').trigger('click');
        expect(views()[0]).toBe(22);
        await w.find('[data-testid="sort-views"]').trigger('click');
        expect(w.findAll('th')[1]!.attributes('aria-sort')).toBe('none');
        expect(firstCells(w)[0]).toBe('Berita 01');
    });

    it('Shift-klik menambah kolom sortir kedua dan menampilkan nomor urutan', async () => {
        const data = [
            { id: 1, title: 'B', views: 1 },
            { id: 2, title: 'A', views: 2 },
            { id: 3, title: 'A', views: 1 },
        ];
        const w = mountTable({ props: { columns, data, mode: 'server', total: 3 } });
        await w.find('[data-testid="sort-title"]').trigger('click');
        await w.find('[data-testid="sort-views"]').trigger('click', { shiftKey: true });
        const evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(evt.sorting).toEqual([
            { id: 'title', desc: false },
            { id: 'views', desc: false },
        ]);
        expect(w.findAll('[data-testid="sort-index"]').map((s) => s.text())).toEqual(['1', '2']);
    });

    it('nomor halaman + tombol pertama/terakhir', async () => {
        const w = mountTable({ props: { columns, data: posts } });
        const pageText = () => w.find('[data-testid="table-page"]').text();
        expect(pageText()).toBe('Halaman 1 dari 3');
        expect(w.find('[data-testid="page-first"]').attributes('disabled')).toBeDefined();
        await w.find('[data-testid="page-last"]').trigger('click');
        expect(pageText()).toBe('Halaman 3 dari 3');
        expect(w.find('[data-testid="page-last"]').attributes('disabled')).toBeDefined();
        await w.find('[data-testid="page-first"]').trigger('click');
        expect(pageText()).toBe('Halaman 1 dari 3');
    });

    it('kosong tetap "Halaman 1 dari 1"', () => {
        const w = mountTable({ props: { columns, data: [] } });
        expect(w.find('[data-testid="table-page"]').text()).toBe('Halaman 1 dari 1');
    });

    it('density compact merapatkan padding sel', () => {
        const normal = mountTable({ props: { columns, data: posts.slice(0, 1) } });
        const compact = mountTable({ props: { columns, data: posts.slice(0, 1), density: 'compact' } });
        expect(normal.find('td').classes()).toContain('py-3');
        expect(compact.find('td').classes()).toContain('py-1');
    });
});

describe('AdminDataTable kolom, filter, pin, CSV', () => {
    interface Item {
        id: number;
        title: string;
        status: 'draft' | 'terbit';
        views: number;
    }
    const items: Item[] = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        title: `Item ${String(i + 1).padStart(2, '0')}`,
        status: i % 3 === 0 ? 'draft' : 'terbit',
        views: i * 10,
    }));
    const statusOptions = [
        { label: 'Draf', value: 'draft' },
        { label: 'Terbit', value: 'terbit' },
    ];
    const cols: AdminColumnDef<Item>[] = [
        { accessorKey: 'title', header: 'Judul' },
        { accessorKey: 'status', header: 'Status', meta: { filter: { options: statusOptions } } },
        { accessorKey: 'views', header: 'Dilihat', meta: { label: 'Jumlah dilihat' } },
        { id: 'catatan', header: 'Catatan', cell: () => '—', meta: { csv: (r: Item) => `#${r.id}` } },
    ];
    const headers = (w: ReturnType<typeof mount>) => w.findAll('th').map((th) => th.text());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const api = (w: ReturnType<typeof mount>) => (w.vm as any).table;

    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    async function openMenu(trigger: string) {
        const el = document.querySelector<HTMLElement>(`[data-testid="${trigger}"]`)!;
        el.click();
        await flushPromises();
    }
    function menuItem(testid: string) {
        return document.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
    }

    it('view.columnVisibility menyembunyikan kolom; colspan baris kosong ikut menyesuaikan', async () => {
        const w = mountTable({ props: { columns: cols, data: [], view: { columnVisibility: { views: false } } } });
        expect(headers(w)).toEqual(['Judul', 'Status', 'Catatan']);
        expect(w.find('[data-testid="table-empty"]').attributes('colspan')).toBe('3');
    });

    it('menu Kolom menyembunyikan kolom dan memancarkan update:view (bukan update:state)', async () => {
        const w = mountTable({ props: { columns: cols, data: items }, attachTo: document.body });
        await openMenu('table-columns');
        const toggle = menuItem('column-toggle-views');
        expect(toggle?.textContent).toContain('Jumlah dilihat');
        toggle!.click();
        await nextTick();
        expect(headers(w)).not.toContain('Dilihat');
        expect(w.emitted('update:view')!.at(-1)![0]).toMatchObject({ columnVisibility: { views: false } });
        expect(w.emitted('update:state')).toBeUndefined();
        w.unmount();
    });

    it('filter faceted (client): menyaring, jumlah per opsi, kembali ke halaman 1, Reset', async () => {
        const w = mountTable({ props: { columns: cols, data: items }, attachTo: document.body });
        await w.find('[data-testid="page-next"]').trigger('click');
        await openMenu('facet-status');
        const options = document.querySelectorAll<HTMLElement>('[data-testid="facet-option-status"]');
        expect([...options].map((o) => o.textContent?.replace(/\s+/g, ' ').trim())).toEqual(['Draf5', 'Terbit10']);
        options[0]!.click();
        await nextTick();
        expect(range(w)).toBe('1–5 dari 5');
        expect(w.findAll('[data-testid="table-row"]').map((r) => r.findAll('td')[1]!.text())).toEqual(Array(5).fill('draft'));
        expect(w.find('[data-testid="facet-status"]').text()).toContain('Draf');
        const evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(evt.columnFilters).toEqual([{ id: 'status', value: ['draft'] }]);
        expect(evt.pagination.pageIndex).toBe(0);

        await w.find('[data-testid="table-reset-filters"]').trigger('click');
        expect(range(w)).toBe('1–10 dari 15');
        expect(w.find('[data-testid="table-reset-filters"]').exists()).toBe(false);
        w.unmount();
    });

    it('filter faceted (client) tanpa opsi menurunkan opsi dari nilai unik', async () => {
        const auto: AdminColumnDef<Item>[] = [{ accessorKey: 'status', header: 'Status', meta: { filter: {} } }];
        mountTable({ props: { columns: auto, data: items }, attachTo: document.body });
        await openMenu('facet-status');
        const labels = [...document.querySelectorAll('[data-testid="facet-option-status"]')].map((o) => o.textContent?.replace(/\s+/g, ' ').trim());
        expect(labels).toEqual(['draft5', 'terbit10']);
    });

    describe('kotak cari facet', () => {
        const regions = Array.from({ length: 16 }, (_, i) => ({ label: `Wilayah ${String.fromCharCode(65 + i)}`, value: `w${i}` }));
        const regionCols = (filter: Record<string, unknown>): AdminColumnDef<Item>[] => [
            { accessorKey: 'title', header: 'Judul' },
            { id: 'region', accessorFn: (r) => `w${r.id % 16}`, header: 'Wilayah', meta: { filter } },
        ];
        const optionLabels = (id: string) =>
            [...document.querySelectorAll(`[data-testid="facet-option-${id}"]`)].map((o) => o.textContent?.replace(/\s+/g, ' ').trim());

        it('≤ 15 opsi tanpa kotak cari; > 15 opsi otomatis ada', async () => {
            mountTable({ props: { columns: cols, data: items }, attachTo: document.body });
            await openMenu('facet-status');
            expect(menuItem('facet-search-status')).toBeNull();
            document.body.innerHTML = '';

            mountTable({ props: { columns: regionCols({ options: regions }), data: items }, attachTo: document.body });
            await openMenu('facet-region');
            expect(menuItem('facet-search-region')).not.toBeNull();
            expect(optionLabels('region')).toHaveLength(16);
        });

        it('meta.filter.searchable menimpa ambang', async () => {
            mountTable({ props: { columns: regionCols({ options: regions, searchable: false }), data: items }, attachTo: document.body });
            await openMenu('facet-region');
            expect(menuItem('facet-search-region')).toBeNull();
            document.body.innerHTML = '';

            const forced = cols.map((c) => ('accessorKey' in c && c.accessorKey === 'status' ? { ...c, meta: { filter: { options: statusOptions, searchable: true } } } : c));
            mountTable({ props: { columns: forced, data: items }, attachTo: document.body });
            await openMenu('facet-status');
            expect(menuItem('facet-search-status')).not.toBeNull();
        });

        it('mengetik menyaring opsi menurut label; tanpa hasil → teks kosong; pilih tetap memfilter & popover tetap terbuka', async () => {
            const w = mountTable({ props: { columns: regionCols({ options: regions }), data: items }, attachTo: document.body });
            await openMenu('facet-region');
            const input = menuItem('facet-search-region') as HTMLInputElement;
            input.value = 'wilayah c';
            input.dispatchEvent(new Event('input'));
            await flushPromises();
            expect(optionLabels('region')).toEqual(['Wilayah C1']);

            menuItem('facet-option-region')!.click();
            await flushPromises();
            const evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
            expect(evt.columnFilters).toEqual([{ id: 'region', value: ['w2'] }]);
            expect(menuItem('facet-content-region')).not.toBeNull();
            expect(w.find('[data-testid="facet-region"]').text()).toContain('Wilayah C');

            const again = menuItem('facet-search-region') as HTMLInputElement;
            again.value = 'zzz';
            again.dispatchEvent(new Event('input'));
            await flushPromises();
            expect(optionLabels('region')).toEqual([]);
            expect(menuItem('facet-empty-region')?.textContent).toContain('Tidak ada opsi.');
        });
    });

    describe('facet async (loadOptions)', () => {
        const authors = [
            { label: 'Ani', value: 'a1' },
            { label: 'Budi', value: 'b2' },
            { label: 'Citra', value: 'c3' },
        ];
        type Loader = (q: string, ctx: { signal: AbortSignal }) => Promise<typeof authors>;
        const authorCols = (filter: Record<string, unknown>): AdminColumnDef<Item>[] => [
            { accessorKey: 'title', header: 'Judul' },
            { id: 'author', accessorFn: (r) => authors[r.id % 3]!.value, header: 'Penulis', meta: { filter } },
        ];
        const optionLabels = () => [...document.querySelectorAll('[data-testid="facet-option-author"]')].map((o) => o.textContent?.replace(/\s+/g, ' ').trim());
        const settle = async (ms = 5) => {
            await new Promise((r) => setTimeout(r, ms));
            await flushPromises();
        };
        const type = async (text: string) => {
            const input = menuItem('facet-search-author') as HTMLInputElement;
            input.value = text;
            input.dispatchEvent(new Event('input'));
            await flushPromises();
        };

        it('buka → loadOptions("") ; kotak cari selalu ada, tanpa jumlah; hasil server tidak disaring lokal', async () => {
            const loadOptions = vi.fn<Loader>(async (q) => (q ? [{ label: 'Zaenal', value: 'z9' }] : authors));
            mountTable({ props: { columns: authorCols({ loadOptions, debounce: 0 }), data: items }, attachTo: document.body });
            await openMenu('facet-author');
            await settle();
            expect(loadOptions).toHaveBeenCalledWith('', expect.objectContaining({ signal: expect.any(AbortSignal) }));
            expect(menuItem('facet-search-author')).not.toBeNull();
            expect(optionLabels()).toEqual(['Ani', 'Budi', 'Citra']);

            await type('ani');
            await settle();
            expect(loadOptions).toHaveBeenLastCalledWith('ani', expect.anything());
            // "Zaenal" tidak memuat "ani" tapi tetap tampil: penyaringan milik server.
            expect(optionLabels()).toEqual(['Zaenal']);
        });

        it('debounce: ketikan beruntun memanggil server sekali; request lama dibatalkan & hasil basi diabaikan', async () => {
            const pending: { q: string; signal: AbortSignal; resolve: (v: typeof authors) => void }[] = [];
            const loadOptions = vi.fn<Loader>((q, { signal }) => new Promise((resolve) => pending.push({ q, signal, resolve })));
            mountTable({ props: { columns: authorCols({ loadOptions, debounce: 50 }), data: items }, attachTo: document.body });
            await openMenu('facet-author');
            expect(loadOptions).toHaveBeenCalledTimes(1);
            expect(menuItem('facet-loading-author')?.textContent).toContain('Memuat…');

            await type('b');
            await type('bu');
            await settle(80);
            expect(loadOptions).toHaveBeenCalledTimes(2);
            expect(pending[1]!.q).toBe('bu');
            expect(pending[0]!.signal.aborted).toBe(true);

            pending[1]!.resolve([authors[1]!]);
            await flushPromises();
            pending[0]!.resolve(authors); // basi, loader mengabaikan signal
            await flushPromises();
            expect(optionLabels()).toEqual(['Budi']);
            expect(menuItem('facet-loading-author')).toBeNull();
        });

        it('gagal → teks error + Coba lagi memuat ulang; kosong → teks kosong', async () => {
            let fail = true;
            const loadOptions = vi.fn<Loader>(async () => {
                if (fail) throw new Error('500');
                return [];
            });
            mountTable({ props: { columns: authorCols({ loadOptions, debounce: 0 }), data: items }, attachTo: document.body });
            await openMenu('facet-author');
            await settle();
            expect(menuItem('facet-error-author')?.textContent).toContain('Gagal memuat opsi.');

            fail = false;
            menuItem('facet-retry-author')!.click();
            await settle();
            expect(loadOptions).toHaveBeenCalledTimes(2);
            expect(menuItem('facet-error-author')).toBeNull();
            expect(menuItem('facet-empty-author')?.textContent).toContain('Tidak ada opsi.');
        });

        it('opsi terpilih tetap tampil di atas walau tidak ada di hasil; label dari cache/seed; columnFilters terpancar', async () => {
            const loadOptions = vi.fn<Loader>(async (q) => (q === 'c' ? [authors[2]!] : authors));
            const w = mountTable({
                props: {
                    columns: authorCols({ loadOptions, debounce: 0, options: [{ label: 'Dewi (seed)', value: 'd4' }] }),
                    data: items,
                    mode: 'server',
                    total: 15,
                    state: { columnFilters: [{ id: 'author', value: ['d4'] }] },
                },
                attachTo: document.body,
            });
            expect(w.find('[data-testid="facet-author"]').text()).toContain('Dewi (seed)');
            await openMenu('facet-author');
            await settle();
            expect(optionLabels()).toEqual(['Dewi (seed)', 'Ani', 'Budi', 'Citra']);

            (document.querySelectorAll<HTMLElement>('[data-testid="facet-option-author"]')[2]!).click(); // Budi
            await flushPromises();
            let evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
            expect(evt.columnFilters).toEqual([{ id: 'author', value: ['d4', 'b2'] }]);

            await type('c');
            await settle();
            expect(optionLabels()).toEqual(['Dewi (seed)', 'Budi', 'Citra']);
            expect(w.find('[data-testid="facet-author"]').text()).toContain('Budi');

            (document.querySelectorAll<HTMLElement>('[data-testid="facet-option-author"]')[2]!).click(); // Citra
            await flushPromises();
            evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
            expect(evt.columnFilters).toEqual([{ id: 'author', value: ['d4', 'b2', 'c3'] }]);
        });
    });

    it('filter faceted (server): memancarkan columnFilters tanpa menyaring lokal, tanpa jumlah', () => {
        const w = mountTable({ props: { columns: cols, data: items.slice(0, 10), mode: 'server', total: 15 } });
        api(w).getColumn('status').setFilterValue(['terbit']);
        const evt = w.emitted('update:state')!.at(-1)![0] as AdminTableState;
        expect(evt.columnFilters).toEqual([{ id: 'status', value: ['terbit'] }]);
        return nextTick().then(() => expect(w.findAll('[data-testid="table-row"]')).toHaveLength(10));
    });

    it('mode server: columnFilters dari state app disinkronkan', async () => {
        const w = mountTable({ props: { columns: cols, data: items, mode: 'server', total: 15 } });
        await w.setProps({ state: { columnFilters: [{ id: 'status', value: ['draft'] }] } });
        expect(w.find('[data-testid="facet-status"]').text()).toContain('Draf');
    });

    it('columnPinning: sel tersemat sticky dengan offset; kolom checkbox ikut di kiri', () => {
        const w = mountTable({
            props: { columns: cols, data: items.slice(0, 2), selectable: true, view: { columnPinning: { left: ['title'] } } },
        });
        const ths = w.findAll('th');
        expect(ths[0]!.attributes('data-pinned')).toBe('left');
        expect(ths[0]!.attributes('style')).toContain('left: 0px');
        expect(ths[1]!.attributes('data-pinned')).toBe('left');
        expect(ths[1]!.attributes('style')).toContain('left: 40px');
        expect(ths[1]!.classes()).toContain('sticky');
        const td = w.find('[data-testid="table-row"]').findAll('td')[1]!;
        expect(td.classes()).toContain('sticky');
        expect(td.attributes('style')).toContain('box-shadow');
        expect(ths[2]!.attributes('data-pinned')).toBeUndefined();
    });

    it('pin lewat API memancarkan update:view tanpa id kolom khusus', () => {
        const w = mountTable({ props: { columns: cols, data: items.slice(0, 2), selectable: true } });
        api(w).getColumn('views').pin('right');
        expect(w.emitted('update:view')!.at(-1)![0]).toMatchObject({ columnPinning: { left: [], right: ['views'] } });
    });

    it('stickyHeader + maxHeight: batas tinggi hanya di lg+ (tanpa gulir bersarang di mobile), th menempel', () => {
        const w = mountTable({ props: { columns: cols, data: items, stickyHeader: true, maxHeight: '20rem' } });
        const frame = w.find('[data-testid="table-frame"]');
        expect(frame.attributes('style')).toContain('--admin-table-max-h: 20rem');
        expect(frame.classes().join(' ')).toContain('lg:[&>[data-slot=table-container]]:max-h-');
        expect(w.find('[data-testid="table-scroll"]').attributes('style') ?? '').not.toContain('max-height');
        expect(w.find('th').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0', 'bg-background']));
    });

    it('resizable: pegangan per kolom, lebar dari size, table-fixed; klik dua kali reset', async () => {
        const w = mountTable({ props: { columns: cols, data: items.slice(0, 2), resizable: true, view: { columnSizing: { title: 300 } } } });
        expect(w.find('table').classes()).toContain('table-fixed');
        expect(w.find('th').attributes('style')).toContain('width: 300px');
        const handle = w.find('[data-testid="resize-title"]');
        expect(handle.attributes('role')).toBe('separator');
        await handle.trigger('dblclick');
        // Kolom tanpa `size` kembali auto: tanpa lebar pasti, berbagi sisa lebar tabel.
        expect(w.find('th').attributes('style') ?? '').not.toContain('width');
        expect(w.emitted('update:view')!.at(-1)![0]).toMatchObject({ columnSizing: {} });
    });

    it('resizable: kolom tanpa size berbagi lebar; tabel 100% dengan lebar minimum', () => {
        const sized: AdminColumnDef<Item>[] = [{ ...cols[0]!, size: 240 } as AdminColumnDef<Item>, ...cols.slice(1)];
        const w = mountTable({ props: { columns: sized, data: items.slice(0, 2), resizable: true } });
        const ths = w.findAll('th');
        expect(ths[0]!.attributes('style')).toContain('width: 240px');
        expect(ths[1]!.attributes('style') ?? '').not.toContain('width');
        const style = w.find('table').attributes('style')!;
        expect(style).toContain('width: 100%');
        expect(style).toContain(`min-width: ${240 + (cols.length - 1) * 100}px`);
    });

    it("meta.align 'end': header dan sel rata kanan dengan tabular-nums", () => {
        const aligned = cols.map((c) => ('accessorKey' in c && c.accessorKey === 'views' ? { ...c, meta: { ...c.meta, align: 'end' as const } } : c));
        const w = mountTable({ props: { columns: aligned, data: items.slice(0, 1) } });
        const index = w.findAll('th').findIndex((th) => th.text().includes('Dilihat'));
        expect(w.findAll('th')[index]!.classes()).toContain('text-right');
        expect(w.findAll('td')[index]!.classes()).toEqual(expect.arrayContaining(['text-right', 'tabular-nums']));
    });

    it('tanpa resizable tidak ada pegangan', () => {
        const w = mountTable({ props: { columns: cols, data: items.slice(0, 2) } });
        expect(w.find('[data-testid^="resize-"]').exists()).toBe(false);
    });

    it('CSV (client): semua baris terfilter & terurut, kolom tampil, meta.label & meta.csv', async () => {
        let blob: Blob | undefined;
        vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => ((blob = b as Blob), 'blob:x'));
        vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        const w = mountTable({
            props: {
                columns: cols,
                data: items,
                exportable: true,
                csvFilename: 'item.csv',
                state: { sorting: [{ id: 'views', desc: true }], columnFilters: [{ id: 'status', value: ['terbit'] }] },
                view: { columnVisibility: { status: false } },
            },
        });
        await w.find('[data-testid="table-export"]').trigger('click');
        expect(click).toHaveBeenCalledOnce();
        expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('item.csv');
        const lines = (await blob!.text()).replace(/^﻿/, '').split('\r\n');
        expect(lines[0]).toBe('Judul,Jumlah dilihat,Catatan');
        expect(lines).toHaveLength(11); // header + 10 baris "terbit" (lintas halaman)
        expect(lines[1]).toBe('Item 15,140,#15');
    });

    it('CSV (server): memancarkan export dengan state & kolom tampil, tanpa unduh', async () => {
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        const w = mountTable({ props: { columns: cols, data: items.slice(0, 10), mode: 'server', total: 15, exportable: true } });
        await w.find('[data-testid="table-export"]').trigger('click');
        expect(click).not.toHaveBeenCalled();
        expect(w.emitted('export')![0]![0]).toEqual({
            state: { sorting: [], globalFilter: '', pagination: { pageIndex: 0, pageSize: 10 }, columnFilters: [] },
            columns: [
                { id: 'title', label: 'Judul' },
                { id: 'status', label: 'Status' },
                { id: 'views', label: 'Jumlah dilihat' },
                { id: 'catatan', label: 'Catatan' },
            ],
        });
    });

    it('columnToggle=false menyembunyikan menu Kolom; tanpa exportable tidak ada tombol CSV', () => {
        const w = mountTable({ props: { columns: cols, data: items, columnToggle: false } });
        expect(w.find('[data-testid="table-columns"]').exists()).toBe(false);
        expect(w.find('[data-testid="table-export"]').exists()).toBe(false);
    });
});
