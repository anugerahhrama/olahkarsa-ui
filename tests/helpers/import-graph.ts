import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const srcDir = resolve(__dirname, '../../src');

/** Resolve impor lokal (`#admin/*`, `#landing/*`, relatif) ke file; `null` untuk spesifier paket. */
function resolveLocal(spec: string, fromFile: string): string | null {
    let base: string;
    const alias = /^#(admin|landing)\/(.*)$/.exec(spec);
    if (alias) base = resolve(srcDir, alias[1]!, alias[2]!);
    else if (spec.startsWith('.')) base = resolve(dirname(fromFile), spec);
    else return null;
    const candidates = [base, `${base}.ts`, `${base}.vue`, resolve(base, 'index.ts')];
    const hit = candidates.find((c) => /\.(ts|vue)$/.test(c) && existsSync(c));
    if (!hit) throw new Error(`Tidak bisa resolve '${spec}' dari ${fromFile}`);
    return hit;
}

/** Semua spesifier paket (impor statis, type, side-effect, dan `import('…')`) yang dicapai dari `entry` → file yang mengimpornya. */
export function reachableSpecifiers(entry: string): Map<string, string> {
    const found = new Map<string, string>();
    const seen = new Set<string>();
    const queue = [entry];
    const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
    while (queue.length) {
        const file = queue.pop()!;
        if (seen.has(file)) continue;
        seen.add(file);
        for (const [, spec] of readFileSync(file, 'utf8').matchAll(pattern)) {
            const local = resolveLocal(spec!, file);
            if (local) queue.push(local);
            else if (!found.has(spec!)) found.set(spec!, file);
        }
    }
    return found;
}
