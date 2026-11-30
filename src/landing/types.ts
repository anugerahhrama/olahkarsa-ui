import type { Component } from 'vue';

/** Komponen tautan app (mis. Inertia `Link`), atau nama tag (`'a'`). */
export type SiteLinkComponent = string | Component;

export type SiteLinkTarget = '_self' | '_blank';

export interface SiteNavItem {
    /** Unik; juga nama slot `item-<key>` untuk mengganti item (mis. mega menu). */
    key: string;
    label: string;
    href: string;
    /** Ditentukan app dari URL saat ini; diberi `aria-current="page"`. */
    active?: boolean;
    target?: SiteLinkTarget;
}

export interface SiteNavCta {
    label: string;
    href: string;
    target?: SiteLinkTarget;
}

export interface SiteFooterLink {
    label: string;
    href: string;
    target?: SiteLinkTarget;
}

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
