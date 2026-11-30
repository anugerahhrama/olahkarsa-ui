/** Satu garis kontur pada SVG `viewBox="0 0 600 600"`. */
export interface ContourPath {
    d: string;
    /** Garis kuning "berikutnya/terbaru" (tepat satu per peta). */
    accent: boolean;
    opacity: number;
    width: number;
    /** Jeda animasi gambar garis (ms). */
    delay: number;
}

export interface ContourOptions {
    /** Jumlah garis (default 16). */
    rings?: number;
    /** Indeks garis kuning (default 4). */
    accentRing?: number;
}

/** PRNG mulberry32: seed sama → urutan sama, jadi peta identik di server & browser. */
function rng(seed: number) {
    let s = seed | 0;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Peta kontur deterministik (DESIGN-LANGUAGE "Aturan ciri khas" no. 1), di-port dari
 * `docs/mockup/index.html`: lingkaran konsentris yang dibengkokkan tiga gelombang sinus.
 */
export function contourPaths(seed: number, { rings = 16, accentRing = 4 }: ContourOptions = {}): ContourPath[] {
    const r = rng(seed);
    const cx = 360;
    const cy = 290;
    const points = 96;
    const phase = [r() * 6.28, r() * 6.28, r() * 6.28];
    const amp = [0.16 + r() * 0.06, 0.09 + r() * 0.04, 0.04 + r() * 0.03];

    return Array.from({ length: rings }, (_, k) => {
        const radius = 26 + k * 21;
        const segments: string[] = [];
        for (let i = 0; i <= points; i++) {
            const a = (i / points) * Math.PI * 2;
            const w =
                1 +
                amp[0]! * Math.sin(2 * a + phase[0]! + k * 0.18) +
                amp[1]! * Math.sin(3 * a + phase[1]! - k * 0.11) +
                amp[2]! * Math.sin(5 * a + phase[2]! + k * 0.07);
            const x = (cx + Math.cos(a) * radius * w * 1.08).toFixed(1);
            const y = (cy + Math.sin(a) * radius * w).toFixed(1);
            segments.push(`${i ? 'L' : 'M'}${x} ${y}`);
        }
        const accent = k === accentRing;
        return {
            d: `${segments.join('')}Z`,
            accent,
            opacity: accent ? 0.9 : Number((0.25 + 0.5 * (1 - k / rings)).toFixed(2)),
            width: accent ? 1.6 : 1.1,
            delay: k * 60,
        };
    });
}
