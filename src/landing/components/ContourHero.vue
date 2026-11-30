<script setup lang="ts">
import { contourPaths } from '#landing/contour';
import type { ContourHeroStat } from '#landing/types';
import { computed, useId } from 'vue';

const props = withDefaults(
    defineProps<{
        title?: string;
        description?: string;
        /** Seed peta kontur; seed sama = peta sama di server & browser. Bedakan per halaman. */
        seed?: number;
        /** Tag judul: `h1` untuk hero halaman, `h2` bila hero bukan judul utama. */
        as?: 'h1' | 'h2';
        /** Hashtag kampanye di pill kuning, mis. "#FutureStartsHere". */
        hashtag?: string;
        hashtagCaption?: string;
        /** Baris angka di bawah hero. */
        stats?: ContourHeroStat[];
    }>(),
    {
        seed: 7,
        as: 'h1',
        stats: () => [],
    },
);

defineSlots<{
    /** Ganti isi judul (mis. bagian judul bertautan). */
    title?: () => unknown;
    /** Konten tambahan di bawah deskripsi. */
    default?: () => unknown;
    /** Tombol; pakai `Button variant="secondary"` untuk tombol terang (D-15). */
    actions?: () => unknown;
}>();

const titleId = useId();
const paths = computed(() => contourPaths(props.seed));
</script>

<template>
    <section data-slot="contour-hero" :aria-labelledby="titleId" class="relative isolate overflow-hidden rounded-3xl bg-brand-deep text-white">
        <div
            aria-hidden="true"
            class="absolute inset-0 -z-20 bg-[radial-gradient(110%_90%_at_88%_0%,rgb(56_189_248/0.55)_0%,rgb(0_71_194/0.75)_38%,rgb(0_56_117/0)_75%)]"
        />
        <svg
            viewBox="0 0 600 600"
            aria-hidden="true"
            focusable="false"
            data-testid="contour-hero-map"
            class="pointer-events-none absolute top-[30%] -right-[55%] -z-10 h-[110%] w-[150%] opacity-60 sm:-top-[30%] sm:-right-[14%] sm:h-[160%] sm:w-[95%]"
        >
            <path
                v-for="(path, i) in paths"
                :key="i"
                :d="path.d"
                fill="none"
                pathLength="1"
                :stroke="path.accent ? 'var(--color-brand-accent)' : 'var(--color-brand-sky)'"
                :stroke-opacity="path.opacity"
                :stroke-width="path.width"
                :data-accent="path.accent || undefined"
                :style="{ animationDelay: `${path.delay}ms` }"
                class="motion-safe:animate-contour-draw motion-safe:[stroke-dasharray:1]"
            />
        </svg>

        <div class="theme-landing-inverse max-w-3xl px-6 pt-16 pb-14 md:px-16 md:pt-24 md:pb-20">
            <component :is="as" :id="titleId" class="text-display text-balance md:text-display-lg">
                <slot name="title">{{ title }}</slot>
            </component>
            <p v-if="description" class="mt-6 max-w-prose text-body text-brand-border md:text-lg">{{ description }}</p>
            <slot />

            <div v-if="$slots.actions || hashtag" class="mt-8 flex flex-wrap items-center gap-3">
                <slot name="actions" />
                <span v-if="hashtag" class="inline-flex items-center gap-2.5 text-sm text-brand-border" data-testid="contour-hero-hashtag">
                    <b class="rounded-full bg-brand-accent px-2.5 py-1 font-semibold text-brand-deep">{{ hashtag }}</b>
                    <template v-if="hashtagCaption">{{ hashtagCaption }}</template>
                </span>
            </div>

            <dl v-if="stats.length" class="mt-12 grid grid-cols-3 gap-3 border-t border-white/20 pt-6 sm:flex sm:flex-wrap sm:gap-x-10 sm:gap-y-6" data-testid="contour-hero-stats">
                <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse">
                    <dt class="text-[13px] text-white/72 sm:text-sm">{{ stat.label }}</dt>
                    <dd class="text-heading-sm text-white tabular-nums sm:text-heading">{{ stat.value }}</dd>
                </div>
            </dl>
        </div>
    </section>
</template>
