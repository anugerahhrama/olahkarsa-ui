/**
 * Path SVG halus (Catmull-Rom → Bézier) untuk deret angka, di kotak `width`×`height`.
 * Mengembalikan garis dan area (garis ditutup ke dasar kotak).
 * `top` = ruang kosong di atas garis (default sama dengan `padding`), agar gelombang tidak memenuhi kotak.
 */
export function sparklinePaths(values: number[], width: number, height: number, padding = 2, top = padding) {
    if (values.length === 0) return { line: '', area: '' };
    const series = values.length === 1 ? [values[0]!, values[0]!] : values;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const step = width / (series.length - 1);
    const points = series.map((v, i) => [i * step, top + (1 - (v - min) / span) * (height - top - padding)] as const);

    const f = (n: number) => Math.round(n * 100) / 100;
    let line = `M${f(points[0]![0])},${f(points[0]![1])}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] ?? points[i]!;
        const p1 = points[i]!;
        const p2 = points[i + 1]!;
        const p3 = points[i + 2] ?? p2;
        const c1x = p1[0] + (p2[0] - p0[0]) / 6;
        const c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6;
        const c2y = p2[1] - (p3[1] - p1[1]) / 6;
        line += ` C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`;
    }
    const area = `${line} L${f(width)},${height} L0,${height} Z`;
    return { line, area };
}
