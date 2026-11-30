<script setup lang="ts">
import SiteLink from '#landing/components/SiteLink.vue';
import type { SiteNavCta, SiteNavItem } from '#landing/types';
import { Button } from '#admin/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '#admin/ui/sheet';
import { Menu } from '@lucide/vue';
import type { ComponentPublicInstance } from 'vue';
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';

const props = withDefaults(
    defineProps<{
        items: SiteNavItem[];
        /** Ditampilkan setelah logo: "logo │ nama produk". */
        productName?: string;
        homeHref?: string;
        /** Tombol utama kecil di kanan. */
        cta?: SiteNavCta;
        /**
         * Mode di atas hero gelap: selama halaman belum di-scroll bar transparan dan
         * ber-scope `.theme-landing-inverse`; setelah scroll jadi bar putih mengambang.
         * Header juga tidak memakan tinggi (hero naik ke bawahnya).
         */
        transparent?: boolean;
        /** Jarak scroll (px) sebelum mode transparan berubah jadi bar putih. */
        scrollThreshold?: number;
        navLabel?: string;
        menuLabel?: string;
        /** Judul Sheet mobile untuk pembaca layar bila tidak ada brand/productName. */
        menuTitle?: string;
    }>(),
    {
        homeHref: '/',
        transparent: false,
        scrollThreshold: 20,
        navLabel: 'Navigasi utama',
        menuLabel: 'Buka menu navigasi',
        menuTitle: 'Menu',
    },
);

defineSlots<{
    /** Logo. Dirender di bar dan di header Sheet mobile. */
    brand?: () => unknown;
    /** Aksi desktop sebelum CTA (mis. pengalih bahasa). */
    actions?: () => unknown;
    /** Isi bawah Sheet mobile sebelum CTA. `close` menutup Sheet. */
    'mobile-footer'?: (props: { close: () => void }) => unknown;
    /** Ganti satu item (mis. mega menu). Dirender di desktop (`mobile: false`) dan Sheet (`mobile: true`). */
    [key: `item-${string}`]: (props: { item: SiteNavItem; mobile: boolean; close: () => void }) => unknown;
}>();

const menuOpen = ref(false);
const scrolled = ref(false);
const onDark = computed(() => props.transparent && !scrolled.value);

function close() {
    menuOpen.value = false;
}

function onScroll() {
    scrolled.value = window.scrollY > props.scrollThreshold;
}

// Listener tetap terpasang walau `transparent` false: layout persisten (Inertia) bisa mengubahnya per halaman.
onMounted(() => {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
});
onUnmounted(() => window.removeEventListener('scroll', onScroll));

// Garis bawah yang bergeser mengikuti item desktop yang di-hover.
const rowEl = ref<HTMLElement | null>(null);
const itemEls: (HTMLElement | null)[] = [];
const indicator = reactive({ left: 0, width: 0, opacity: 0 });

function setItemEl(el: Element | ComponentPublicInstance | null, index: number) {
    itemEls[index] = el as HTMLElement | null;
}

function showIndicator(index: number) {
    const el = itemEls[index];
    const row = rowEl.value;
    if (!el || !row) return;
    const rect = el.getBoundingClientRect();
    indicator.left = rect.left - row.getBoundingClientRect().left;
    indicator.width = rect.width;
    indicator.opacity = 1;
}

function hideIndicator() {
    indicator.opacity = 0;
}
</script>

<template>
    <header
        data-slot="site-nav"
        :data-tone="onDark ? 'dark' : 'light'"
        :class="['sticky top-0 z-50', transparent && '-mb-[72px]', onDark && 'theme-landing-inverse']"
    >
        <div class="container-page">
            <nav
                :aria-label="navLabel"
                class="mt-3 flex h-[60px] items-center justify-between gap-4 rounded-2xl border px-5 transition-colors duration-300 md:px-6"
                :class="onDark ? 'border-transparent bg-transparent' : 'border-ink-30 bg-white/88 shadow-lg shadow-black/5 backdrop-blur-[14px]'"
            >
                <SiteLink :href="homeHref" class="flex shrink-0 items-center gap-3 text-foreground" data-testid="site-nav-home">
                    <slot name="brand" />
                    <template v-if="productName">
                        <span v-if="$slots.brand" aria-hidden="true" class="h-5 w-px bg-current opacity-25" />
                        <span class="text-meta font-medium">{{ productName }}</span>
                    </template>
                </SiteLink>

                <!-- Desktop -->
                <div ref="rowEl" class="relative hidden items-center md:flex" @mouseleave="hideIndicator">
                    <span
                        aria-hidden="true"
                        class="pointer-events-none absolute -bottom-1 h-0.5 rounded-full bg-primary transition-all duration-300 ease-out"
                        :style="{ left: `${indicator.left}px`, width: `${indicator.width}px`, opacity: indicator.opacity }"
                    />
                    <ul class="flex items-center gap-1">
                        <li v-for="(item, index) in items" :key="item.key" :ref="(el) => setItemEl(el, index)" @mouseenter="showIndicator(index)">
                            <slot :name="`item-${item.key}`" :item="item" :mobile="false" :close="close">
                                <SiteLink
                                    :href="item.href"
                                    :target="item.target"
                                    :aria-current="item.active ? 'page' : undefined"
                                    class="block px-3 py-2 text-[15px] transition-colors duration-200"
                                    :class="item.active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'"
                                >
                                    {{ item.label }}
                                </SiteLink>
                            </slot>
                        </li>
                    </ul>
                </div>

                <div class="hidden items-center gap-3 md:flex">
                    <slot name="actions" />
                    <Button v-if="cta" as-child size="sm">
                        <SiteLink :href="cta.href" :target="cta.target" data-testid="site-nav-cta">{{ cta.label }}</SiteLink>
                    </Button>
                </div>

                <!-- Mobile -->
                <div class="md:hidden">
                    <Sheet v-model:open="menuOpen">
                        <SheetTrigger as-child>
                            <Button variant="ghost" size="icon" :aria-label="menuLabel" data-testid="site-nav-menu-trigger">
                                <Menu class="size-6" />
                            </Button>
                        </SheetTrigger>
                        <!-- Konten di-portal ke <body>: wajib ber-scope theme-landing sendiri (D-15). -->
                        <SheetContent side="right" class="theme-landing" data-testid="site-nav-sheet" v-bind="{ 'aria-describedby': undefined }">
                            <div class="flex h-full flex-col gap-6 overflow-y-auto p-6">
                                <SheetHeader class="border-b p-0 pb-4 text-left">
                                    <SheetTitle class="flex items-center gap-3">
                                        <slot name="brand" />
                                        <span v-if="productName" class="text-meta font-medium">{{ productName }}</span>
                                        <span v-if="!$slots.brand && !productName">{{ menuTitle }}</span>
                                    </SheetTitle>
                                </SheetHeader>

                                <ul class="flex flex-col gap-1">
                                    <li v-for="item in items" :key="item.key">
                                        <slot :name="`item-${item.key}`" :item="item" :mobile="true" :close="close">
                                            <SiteLink
                                                :href="item.href"
                                                :target="item.target"
                                                :aria-current="item.active ? 'page' : undefined"
                                                class="block rounded-md px-4 py-3 text-base transition-colors hover:bg-accent hover:text-accent-foreground"
                                                :class="item.active ? 'font-medium text-foreground' : 'text-muted-foreground'"
                                                @click="close"
                                            >
                                                {{ item.label }}
                                            </SiteLink>
                                        </slot>
                                    </li>
                                </ul>

                                <div v-if="cta || $slots['mobile-footer']" class="mt-auto flex flex-col gap-4 border-t pt-6">
                                    <slot name="mobile-footer" :close="close" />
                                    <Button v-if="cta" as-child size="lg" class="w-full">
                                        <SiteLink :href="cta.href" :target="cta.target" @click="close">{{ cta.label }}</SiteLink>
                                    </Button>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
        </div>
    </header>
</template>
