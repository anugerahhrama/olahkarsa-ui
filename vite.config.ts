import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

// Hanya untuk playground (`npm run dev`) dan test. Paket sendiri dikirim sebagai source SFC (D-17).
export default defineConfig({
    root: 'playground',
    plugins: [vue(), tailwindcss()],
    test: {
        root: '.',
        environment: 'happy-dom',
        include: ['tests/**/*.spec.ts'],
    },
});
