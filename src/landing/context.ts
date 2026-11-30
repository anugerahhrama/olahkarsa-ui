import type { InjectionKey } from 'vue';
import { inject, provide } from 'vue';
import type { SiteLinkComponent } from './types';

const LINK_KEY: InjectionKey<SiteLinkComponent> = Symbol('olahkarsa-site-link');

/** Pasang komponen tautan app (mis. Inertia `Link`) untuk semua komponen landing di bawahnya. */
export function provideSiteLink(component: SiteLinkComponent) {
    provide(LINK_KEY, component);
}

export function useSiteLink(): SiteLinkComponent {
    return inject(LINK_KEY, 'a');
}
