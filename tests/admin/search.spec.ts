import { AdminSearchTrigger } from '#admin/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

describe('AdminSearchTrigger', () => {
    it('klik dan ⌘K/Ctrl+K memancarkan open', async () => {
        const w = mount(AdminSearchTrigger, { props: { placeholder: 'Cari apa saja…' }, attachTo: document.body });
        expect(w.text()).toContain('Cari apa saja…');
        await w.find('button').trigger('click');
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'K', ctrlKey: true }));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k' }));
        const events = w.emitted('open')!;
        expect(events).toHaveLength(3);
        w.unmount();
        // Listener dilepas saat unmount.
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
        expect(events).toHaveLength(3);
    });

    it('kbd disembunyikan bila shortcut=false', () => {
        const w = mount(AdminSearchTrigger, { props: { shortcut: false } });
        expect(w.find('kbd').exists()).toBe(false);
    });
});
