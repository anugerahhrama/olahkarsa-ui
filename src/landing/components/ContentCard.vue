<script setup lang="ts">
import SiteLink from '#landing/components/SiteLink.vue';
import type { CardHeadingTag, ContentCardMedia, SiteLinkTarget } from '#landing/types';
import { Card } from '#admin/ui/card';

withDefaults(
    defineProps<{
        title: string;
        /** Tautan detail; seluruh kartu jadi area klik (stretched link di judul). */
        href?: string;
        target?: SiteLinkTarget;
        description?: string;
        /** Label kecil di atas judul, mis. nama seri event. */
        eyebrow?: string;
        image?: string;
        /** Default kosong: gambar dekoratif, judul sudah menjelaskan isi kartu. */
        imageAlt?: string;
        media?: ContentCardMedia;
        titleTag?: CardHeadingTag;
    }>(),
    {
        imageAlt: '',
        media: 'photo',
        titleTag: 'h3',
    },
);

defineSlots<{
    /** Ganti gambar (mis. `<picture>` atau komponen gambar app). */
    image?: () => unknown;
    /** Tanggal, lokasi, dsb. di bawah deskripsi. */
    meta?: () => unknown;
    /** Baris bawah berbatas garis: tautan, tombol, tag file. Tetap bisa diklik di atas stretched link. */
    footer?: () => unknown;
}>();
</script>

<template>
    <!-- Kelas layout saja; warna, radius, dan hover dari Card + .theme-landing (D-15). -->
    <Card class="relative gap-0 overflow-hidden py-0" :data-media="media">
        <div
            v-if="image || $slots.image"
            data-testid="content-card-media"
            :class="
                media === 'document'
                    ? 'aspect-[4/3] bg-linear-to-b from-brand-surface to-white px-3.5 pt-3.5 [&_img]:rounded-t-[10px] [&_img]:shadow-[0_-1px_0_var(--color-ink-30),0_12px_24px_-10px_rgb(0_56_117/0.35)]'
                    : 'aspect-video bg-brand-surface'
            "
            class="overflow-hidden"
        >
            <slot name="image">
                <img :src="image" :alt="imageAlt" loading="lazy" class="size-full object-cover" />
            </slot>
        </div>

        <div class="flex flex-1 flex-col gap-3 p-card">
            <p v-if="eyebrow" class="text-[13px] font-semibold text-brand-action">{{ eyebrow }}</p>
            <component :is="titleTag" class="line-clamp-3 text-title text-ink-100">
                <SiteLink
                    v-if="href"
                    :href="href"
                    :target="target"
                    class="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-brand-action focus-visible:after:ring-3 focus-visible:after:ring-ring/70"
                >
                    {{ title }}
                </SiteLink>
                <template v-else>{{ title }}</template>
            </component>
            <p v-if="description" class="line-clamp-2 text-meta text-ink-70">{{ description }}</p>
            <div v-if="$slots.meta" class="flex flex-wrap gap-x-4.5 gap-y-2 text-meta text-ink-70">
                <slot name="meta" />
            </div>
            <div v-if="$slots.footer" data-testid="content-card-footer" class="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-ink-30 pt-3.5">
                <slot name="footer" />
            </div>
        </div>
    </Card>
</template>
