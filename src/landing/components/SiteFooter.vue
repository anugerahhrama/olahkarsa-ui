<script setup lang="ts">
import SiteLink from '#landing/components/SiteLink.vue';
import type { SiteFooterLink, SiteFooterSection, SiteSocialLink } from '#landing/types';
import { computed } from 'vue';

const props = withDefaults(
    defineProps<{
        headline?: string;
        tagline?: string;
        /** Kolom tengah: alamat kantor dan/atau daftar tautan. Maks. 4 per baris di desktop. */
        sections?: SiteFooterSection[];
        legalLinks?: SiteFooterLink[];
        socials?: SiteSocialLink[];
        /** Teks setelah "© <tahun>", mis. "OLAHKARSA GROUP HOLDING. All rights reserved." */
        copyright?: string;
        year?: number;
        homeHref?: string;
        socialLabel?: string;
    }>(),
    {
        sections: () => [],
        legalLinks: () => [],
        socials: () => [],
        year: () => new Date().getFullYear(),
        homeHref: '/',
        socialLabel: 'Media sosial',
    },
);

defineSlots<{
    /** Logo di kiri atas. */
    brand?: () => unknown;
    /** Kanan atas, mis. form newsletter milik app. */
    aside?: () => unknown;
}>();

// Kelas ditulis lengkap supaya terbaca pemindai Tailwind.
const gridCols: Record<number, string> = {
    1: 'md:grid-cols-1',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-2 lg:grid-cols-3',
    4: 'md:grid-cols-2 lg:grid-cols-4',
};
const sectionGrid = computed(() => gridCols[Math.min(props.sections.length, 4)] ?? '');
const copyrightLine = computed(() => [`© ${props.year}`, props.copyright].filter(Boolean).join(' '));
</script>

<template>
    <footer data-slot="site-footer" class="w-full border-t border-ink-30 bg-white pt-16 pb-12 md:pt-20">
        <div class="container-page">
            <div v-if="$slots.brand || headline || tagline || $slots.aside" class="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div class="max-w-xl">
                    <SiteLink v-if="$slots.brand" :href="homeHref" class="inline-block" data-testid="site-footer-home">
                        <slot name="brand" />
                    </SiteLink>
                    <p v-if="headline" class="mt-4 text-heading-sm text-brand-deep sm:text-heading">{{ headline }}</p>
                    <p v-if="tagline" class="mt-2 text-meta text-ink-70 sm:text-body">{{ tagline }}</p>
                </div>
                <div v-if="$slots.aside" class="w-full lg:max-w-md">
                    <slot name="aside" />
                </div>
            </div>

            <template v-if="sections.length">
                <hr class="my-10 border-ink-30 sm:my-12" />
                <div class="grid grid-cols-1 gap-8 lg:gap-16" :class="sectionGrid" data-testid="site-footer-sections">
                    <div v-for="section in sections" :key="section.title">
                        <h2 class="text-lg font-semibold text-brand-deep">{{ section.title }}</h2>
                        <p v-if="section.text" class="mt-2 max-w-md text-meta whitespace-pre-line text-ink-70">{{ section.text }}</p>
                        <ul v-if="section.links?.length" class="mt-3 flex flex-col gap-2">
                            <li v-for="link in section.links" :key="link.href">
                                <SiteLink :href="link.href" :target="link.target" class="text-meta text-ink-70 transition-colors hover:text-brand-action">
                                    {{ link.label }}
                                </SiteLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </template>

            <div class="mt-12 flex flex-col-reverse items-center justify-between gap-6 sm:mt-16 lg:flex-row">
                <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-70 lg:justify-start">
                    <span data-testid="site-footer-copyright">{{ copyrightLine }}</span>
                    <SiteLink v-for="link in legalLinks" :key="link.href" :href="link.href" :target="link.target" class="transition-colors hover:text-brand-action">
                        {{ link.label }}
                    </SiteLink>
                </div>

                <ul v-if="socials.length" :aria-label="socialLabel" class="flex items-center gap-4">
                    <li v-for="social in socials" :key="social.href">
                        <a
                            :href="social.href"
                            target="_blank"
                            rel="noopener noreferrer"
                            :aria-label="social.icon ? social.label : undefined"
                            class="flex items-center text-sm text-ink-70 transition-colors hover:text-brand-action"
                        >
                            <component :is="social.icon" v-if="social.icon" class="size-5" aria-hidden="true" />
                            <template v-else>{{ social.label }}</template>
                        </a>
                    </li>
                </ul>
            </div>
        </div>
    </footer>
</template>
