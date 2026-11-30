import { buttonVariants } from '#admin/ui/button';
import { describe, expect, it } from 'vitest';

describe('buttonVariants', () => {
    it('a11y: tombol berisi pekat punya ring-offset agar ring fokus tidak menyatu dengan isi tombol', () => {
        for (const variant of ['default', 'destructive'] as const) {
            const cls = buttonVariants({ variant });
            expect(cls).toContain('focus-visible:ring-offset-2');
            expect(cls).toContain('focus-visible:ring-offset-background');
        }
        expect(buttonVariants({ variant: 'ghost' })).not.toContain('ring-offset-2');
    });
});
