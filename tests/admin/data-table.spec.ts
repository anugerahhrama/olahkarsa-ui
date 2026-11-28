import { AdminDataTable, type AdminColumnDef, type AdminTableState } from '#admin/table';
import { mount } from '@vue/test-utils';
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
const mountTable = (options: { props: Record<string, unknown>; slots?: Record<string, string> }) => mount(AdminDataTable as any, options);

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
