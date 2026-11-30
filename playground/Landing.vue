<script setup lang="ts">
import { ContentCard, ContourHero, HighlightCard, SiteFooter, SiteNav, type SiteFooterSection, type SiteNavItem, type SiteSocialLink } from '#landing/index';
import { Button } from '#admin/ui/button';
import { Input } from '#admin/ui/input';
import { Calendar, Download, Globe, Mail, Video } from '@lucide/vue';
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

const events = [
    { title: 'Zero Waste Real Impact melalui strategi perusahaan mengubah limbah menjadi nilai tambah bisnis', description: 'Bagaimana perusahaan dapat mengoptimalkan pengelolaan limbah untuk mendukung pencapaian PROPER dan target keberlanjutan.', date: '15 October 2026' },
    { title: 'Protecting Biodiversity, Protecting Business: strategi konservasi kehati di wilayah operasi perusahaan', description: 'Di tengah meningkatnya perhatian regulator, investor, dan pasar global terhadap ESG.', date: '01 October 2026' },
    { title: 'Measuring Impact from Upstream to Downstream: penerapan Life Cycle Assessment', description: 'Menghitung dampak lingkungan produk dari bahan baku hingga akhir masa pakai.', date: '17 September 2026' },
];
const reports = [
    { title: 'Mandatory Sustainability Reporting: siapa yang harus bersiap', description: 'Mengulas RPOJK pengganti POJK 51/2017 dan arah pelaporan keberlanjutan Indonesia menuju 2027.', size: '2,0 MB' },
    { title: 'Peran tata kelola dalam mengubah komitmen keberlanjutan menjadi hasil terukur', description: 'Tata kelola menjadi fondasi penting agar komitmen dapat diterjemahkan menjadi hasil.', size: '1,8 MB' },
    { title: 'Membangun praktik Human Rights Due Diligence (HRDD)', description: 'Memahami konsep, implementasi, dan implikasinya bagi bisnis berkelanjutan.', size: '2,9 MB' },
    { title: 'Akankah Waste to Energy mengubah masa depan energi Indonesia?', description: 'Inisiatif strategis Danantara dalam konteks global.', size: '2,4 MB' },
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
            <section class="section-y">
                <div class="container-page flex flex-col gap-6">
                    <ContourHero
                        title="The future of sustainability starts here"
                        description="Industry experts and practitioners discussing sustainable solutions. Gain practical insights, explore new ideas, and be part of the change toward a greener future."
                        hashtag="#FutureStartsHere"
                        hashtag-caption="for a sustainable tomorrow"
                        :stats="[{ value: '40+', label: 'sessions held' }, { value: '12.000+', label: 'participants' }, { value: '4', label: 'event series' }]"
                        as="h2"
                    >
                        <template #actions><Button variant="secondary" size="lg" as-child><a href="#next">See the next event</a></Button></template>
                    </ContourHero>

                    <HighlightCard id="next" title="Membangun pengukuran dampak yang kredibel pada inisiatif program sustainability perusahaan" href="#next">
                        <template #image><div class="size-full min-h-56 bg-brand-surface" /></template>
                        <template #eyebrow><span class="text-meta font-medium text-brand-deep">Next event, Sustainability Insight Series</span></template>
                        <template #meta><span class="inline-flex items-center gap-1.5"><Calendar class="size-4 text-brand-action" />Friday, 13 November 2026</span><span class="inline-flex items-center gap-1.5"><Video class="size-4 text-brand-action" />Online via Zoom</span></template>
                        <template #actions><Button size="lg">Register for free</Button><Button size="lg" variant="outline">View details</Button></template>
                    </HighlightCard>
                </div>
            </section>

            <section class="container-page">
                <h2 class="mb-12 text-heading text-brand-deep">Past events</h2>
                <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <ContentCard v-for="e in events" :key="e.title" :title="e.title" :description="e.description" eyebrow="Sustainability Insight Series" href="#event">
                        <template #image><div class="size-full bg-brand-surface" /></template>
                        <template #meta><span class="inline-flex items-center gap-1.5"><Calendar class="size-4 text-brand-action" />{{ e.date }}</span><span class="inline-flex items-center gap-1.5"><Video class="size-4 text-brand-action" />Online</span></template>
                        <template #footer><span class="text-meta font-semibold text-brand-action">View details</span><Button size="sm" variant="outline"><Download />Certificate</Button></template>
                    </ContentCard>
                </div>
            </section>

            <section class="section-y">
                <div class="container-page flex flex-col gap-12">
                    <ContourHero :seed="38" title="Research for sustainability decisions" description="Expert-written reports on ESG, regulation, and responsible business in Indonesia. Free to read and download." as="h2">
                        <template #actions><Button variant="secondary" size="lg">Read the latest report</Button></template>
                    </ContourHero>
                    <HighlightCard media="cover" title="Indonesia Sustainability 360 Forum recap" description="Indonesia Sustainability 360 Forum 2026 menjadi ruang kolaborasi lintas sektor untuk memperkuat praktik keberlanjutan di Indonesia. Ringkasan sesi, temuan utama, dan rekomendasi untuk perusahaan.">
                        <template #image><div class="size-full bg-linear-to-b from-brand-border to-brand-surface" /></template>
                        <template #eyebrow><span class="text-meta font-medium text-brand-deep">Latest report</span></template>
                        <template #actions><Button size="lg">Read report</Button><Button size="lg" variant="outline"><Download />Download PDF, 4,5 MB</Button></template>
                    </HighlightCard>
                    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        <ContentCard v-for="r in reports" :key="r.title" media="document" :title="r.title" :description="r.description" href="#report">
                            <template #image><div class="size-full rounded-t-[10px] bg-brand-border/60" /></template>
                            <template #footer><span class="rounded-lg border border-brand-border bg-brand-surface px-2 py-0.5 text-[13px] font-semibold text-brand-deep">PDF, {{ r.size }}</span><span class="text-meta font-semibold text-brand-action">Read report</span></template>
                        </ContentCard>
                    </div>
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
