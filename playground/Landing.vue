<script setup lang="ts">
import { SiteFooter, SiteNav, type SiteFooterSection, type SiteNavItem, type SiteSocialLink } from '#landing/index';
import { Button } from '#admin/ui/button';
import { Input } from '#admin/ui/input';
import { Globe, Mail } from '@lucide/vue';
import { computed, ref } from 'vue';

const page = ref('/');
const transparent = ref(true);
const items = computed<SiteNavItem[]>(() =>
    [
        { key: 'home', label: 'Home', href: '/' },
        { key: 'about', label: 'About Us', href: '/about' },
        { key: 'portfolio', label: 'Portfolio', href: '/portfolio' },
        { key: 'insight', label: 'Insight', href: '/insight' },
        { key: 'news', label: 'News', href: '/news' },
        { key: 'report', label: 'Report', href: 'https://report.olahkarsa.com', target: '_blank' as const },
    ].map((item) => ({ ...item, active: item.href === page.value })),
);

const sections: SiteFooterSection[] = [
    { title: 'Head Office', text: 'Berryl Commercial Summarecon Bandung (Lantai 3) Blok BRC/080, Bandung 40296' },
    { title: 'Jakarta Office', text: 'Gedung Centennial Tower Lt. 29 Unit D-F, Jl. Jend. Gatot Subroto Kav. 24-25, Jakarta Selatan' },
];
const socials: SiteSocialLink[] = [
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'Instagram', href: 'https://instagram.com' },
];
</script>

<template>
    <div class="theme-landing flex min-h-screen flex-col bg-white text-ink-100">
        <SiteNav :items="items" product-name="Group" :transparent="transparent" :cta="{ label: 'Contact Us', href: '#contact' }" @click.capture="(e: MouseEvent) => { const a = (e.target as HTMLElement).closest('a'); if (a && a.getAttribute('href')?.startsWith('/')) { e.preventDefault(); page = a.getAttribute('href')!; } }">
            <template #brand>
                <span class="text-lg font-bold">Olahkarsa</span>
            </template>
            <template #actions>
                <button type="button" class="flex items-center gap-1.5 px-3 py-2 text-[15px] text-muted-foreground hover:text-foreground"><Globe class="size-4" /> EN</button>
            </template>
            <template #mobile-footer>
                <div class="flex items-center justify-between rounded-md bg-ink-20 px-4 py-2 text-sm">Language <span class="font-semibold">EN | ID</span></div>
            </template>
        </SiteNav>

        <main class="flex-grow">
            <section class="bg-brand-deep pt-40 pb-32 text-white">
                <div class="container-page">
                    <p class="text-meta text-white/70">Halaman: {{ page }}</p>
                    <h1 class="mt-2 text-heading">Hero gelap (SiteNav transparent)</h1>
                    <label class="mt-6 flex items-center gap-2 text-meta"><input v-model="transparent" type="checkbox" /> transparent</label>
                </div>
            </section>
            <section v-for="n in 4" :key="n" class="section-y">
                <div class="container-page">
                    <h2 class="text-heading-sm text-brand-deep">Section {{ n }}</h2>
                    <p class="mt-4 max-w-2xl text-body text-ink-70">Konten panjang untuk menguji navbar sticky dan perubahan transparan → bar putih saat scroll.</p>
                </div>
            </section>
        </main>

        <SiteFooter
            headline="Stay Ahead in Sustainability."
            tagline="Get the latest insights, trends, and solutions to help turn your sustainability vision into impact."
            :sections="sections"
            :legal-links="[{ label: 'Privacy Policy', href: '#privacy' }, { label: 'Terms of Service', href: '#terms' }]"
            :socials="socials"
            copyright="OLAHKARSA GROUP HOLDING. All rights reserved."
        >
            <template #brand><span class="text-2xl font-bold text-brand-deep">Olahkarsa</span></template>
            <template #aside>
                <form class="flex gap-2" @submit.prevent>
                    <div class="relative flex-1"><Mail class="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-60" /><Input type="email" placeholder="Email untuk berlangganan" class="pl-9" /></div>
                    <Button type="submit">Subscribe</Button>
                </form>
            </template>
        </SiteFooter>
    </div>
</template>
