// `@olahkarsa/ui/admin/table` — AdminDataTable + helper & tipenya, butuh @tanstack/vue-table (peer opsional).
export { default as AdminDataTable } from './components/AdminDataTable.vue';
export { columnLabel, downloadCsv, pageCount, pageRangeText, toCsv, valueUpdater } from './lib/table';
export type * from './table.types';
