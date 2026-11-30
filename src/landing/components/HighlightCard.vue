<script setup lang="ts">
import SiteLink from '#landing/components/SiteLink.vue';
import type { CardHeadingTag, HighlightCardMedia, SiteLinkTarget } from '#landing/types';

withDefaults(
    defineProps<{
        title: string;
        description?: string;
        /** Judul jadi tautan ke detail. */
        href?: string;
        target?: SiteLinkTarget;
        image?: string;
        imageAlt?: string;
        media?: HighlightCardMedia;
        titleTag?: CardHeadingTag;
    }>(),
    {
        imageAlt: '',
        media: 'photo',
        titleTag: 'h2',
    },
);

defineSlots<{
    /** Penanda di atas judul, mis. status "Next event" / "Latest report". */
    eyebrow?: () => unknown;
    image?: () => unknown;
    /** Tanggal, lokasi, dsb. */
    meta?: () => unknown;
    /** Konten tambahan, mis. countdown. */
    default?: () => unknown;
    actions?: () => unknown;
}>();
</script>

<template>
    <!-- Bukan Card: highlight tanpa hover, radius hero (rounded-3xl, D-15), bayangan lembut. -->
    <article
        data-slot="highlight-card"
        :data-media="media"
        class="grid overflow-hidden rounded-3xl border border-ink-30 bg-white shadow-[0_1px_2px_rgb(16_16_16/0.04),0_12px_32px_-12px_rgb(0_56_117/0.18)]"
        :class="media === 'cover' ? 'items-center gap-6 p-5 lg:grid-cols-[440px_1fr] lg:gap-16 lg:p-8' : 'lg:grid-cols-[1.35fr_1fr]'"
    >
        <div
            v-if="image || $slots.image"
            data-testid="highlight-card-media"
            class="overflow-hidden bg-brand-surface"
            :class="media === 'cover' ? 'aspect-[4/3] rounded-[14px]' : 'aspect-[16/10] lg:aspect-auto'"
        >
            <slot name="image">
                <img :src="image" :alt="imageAlt" class="size-full object-cover" />
            </slot>
        </div>

        <div class="flex flex-col gap-4" :class="media === 'cover' ? '' : 'px-6 py-8 lg:p-10'">
            <div v-if="$slots.eyebrow"><slot name="eyebrow" /></div>
            <component :is="titleTag" class="text-heading-sm text-balance text-brand-deep md:text-heading">
                <SiteLink v-if="href" :href="href" :target="target" class="rounded-sm outline-none hover:text-brand-action focus-visible:ring-3 focus-visible:ring-ring/70">
                    {{ title }}
                </SiteLink>
                <template v-else>{{ title }}</template>
            </component>
            <p v-if="description" class="max-w-prose text-body text-ink-70">{{ description }}</p>
            <div v-if="$slots.meta" class="flex flex-wrap gap-x-4.5 gap-y-2 text-meta text-ink-70">
                <slot name="meta" />
            </div>
            <slot />
            <div v-if="$slots.actions" class="mt-auto flex flex-wrap gap-2.5 pt-2">
                <slot name="actions" />
            </div>
        </div>
    </article>
</template>
