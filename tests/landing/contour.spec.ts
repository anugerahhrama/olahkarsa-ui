import { contourPaths } from '#landing/index';
import { describe, expect, it } from 'vitest';

describe('contourPaths', () => {
    it('deterministik: seed sama → peta identik, seed beda → peta beda', () => {
        expect(contourPaths(7)).toEqual(contourPaths(7));
        expect(contourPaths(7)[0]!.d).not.toBe(contourPaths(38)[0]!.d);
    });

    it('16 garis tertutup, tepat satu garis kuning di ring ke-4', () => {
        const paths = contourPaths(7);
        expect(paths).toHaveLength(16);
        expect(paths.filter((p) => p.accent).map((p) => paths.indexOf(p))).toEqual([4]);
        expect(paths.every((p) => p.d.startsWith('M') && p.d.endsWith('Z'))).toBe(true);
        expect(paths.map((p) => p.delay).slice(0, 3)).toEqual([0, 60, 120]);
    });

    it('opsi rings dan accentRing', () => {
        const paths = contourPaths(1, { rings: 5, accentRing: 0 });
        expect(paths).toHaveLength(5);
        expect(paths[0]!.accent).toBe(true);
        expect(paths[0]!.width).toBeGreaterThan(paths[1]!.width);
    });
});
