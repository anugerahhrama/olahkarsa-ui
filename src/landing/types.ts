import type { Component } from 'vue';

/** Komponen tautan app (mis. Inertia `Link`), atau nama tag (`'a'`). */
export type SiteLinkComponent = string | Component;

export type SiteLinkTarget = '_self' | '_blank';

/** Tautan berlabel; dasar item nav, CTA, dan tautan footer. */
export interface SiteLinkItem {
    label: string;
    href: string;
    target?: SiteLinkTarget;
}

export interface SiteNavItem extends SiteLinkItem {
    /** Unik; juga nama slot `item-<key>` untuk mengganti item (mis. mega menu). */
    key: string;
    /** Ditentukan app dari URL saat ini; diberi `aria-current="page"`. */
    active?: boolean;
}

export type SiteNavCta = SiteLinkItem;
export type SiteFooterLink = SiteLinkItem;

/** Satu kolom footer: alamat kantor (`text`) dan/atau daftar tautan. */
export interface SiteFooterSection {
    title: string;
    text?: string;
    links?: SiteFooterLink[];
}

export interface SiteSocialLink {
    /** Dipakai sebagai `aria-label`, dan teks bila `icon` kosong. */
    label: string;
    href: string;
    /** Komponen ikon dari app (lucide v1 tidak punya ikon brand). */
    icon?: Component;
}

/** Satu angka di baris bawah `ContourHero`, mis. `{ value: '40+', label: 'sessions held' }`. */
export interface ContourHeroStat {
    value: string;
    label: string;
}

/** `photo` = foto/poster 16:9; `document` = sampul laporan 4:3 berbingkai. */
export type ContentCardMedia = 'photo' | 'document';

/** `photo` = gambar penuh di kolom kiri (event); `cover` = sampul 4:3 dalam padding (laporan). */
export type HighlightCardMedia = 'photo' | 'cover';

export type CardHeadingTag = 'h2' | 'h3' | 'h4';
