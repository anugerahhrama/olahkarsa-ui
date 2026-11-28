// Tipe AdminDataTable — terpisah dari types.ts karena bergantung pada @tanstack/vue-table (peer opsional).
// Hanya diekspor lewat `@olahkarsa/ui/admin/table`.

/** Definisi kolom AdminDataTable (= `ColumnDef` TanStack Table). */
export type AdminColumnDef<T, V = unknown> = import('@tanstack/vue-table').ColumnDef<T, V>;

export type AdminSortingState = import('@tanstack/vue-table').SortingState;

export interface AdminTablePagination {
    /** Mulai dari 0. */
    pageIndex: number;
    pageSize: number;
}

/** State tabel yang dipancarkan `update:state` — di mode server, app memakainya untuk query. */
export interface AdminTableState {
    sorting: AdminSortingState;
    globalFilter: string;
    pagination: AdminTablePagination;
}

/** Teks UI AdminDataTable (default Bahasa Indonesia). */
export interface AdminTableLabels {
    search: string;
    rowsPerPage: string;
    previous: string;
    next: string;
    /** Penghubung teks rentang, mis. "1–10 dari 42". */
    of: string;
    first: string;
    last: string;
    /** Awalan teks posisi, mis. "Halaman 2 dari 4". */
    page: string;
    selectAll: string;
    selectRow: string;
    /** Akhiran jumlah pilihan, mis. "3 dipilih". */
    selected: string;
    clearSelection: string;
    expand: string;
    rowActions: string;
}

/** Baris terpilih, kunci = id baris (`rowKey`), mis. `{ '12': true }`. */
export type AdminRowSelection = Record<string, boolean>;

export type AdminTableDensity = 'normal' | 'compact';
