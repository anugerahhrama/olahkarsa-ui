import type { InjectionKey } from 'vue';
import { inject, provide } from 'vue';
import type { AdminLinkComponent } from './types';

const LINK_KEY: InjectionKey<AdminLinkComponent> = Symbol('olahkarsa-admin-link');

export function provideAdminLink(component: AdminLinkComponent) {
    provide(LINK_KEY, component);
}

export function useAdminLink(): AdminLinkComponent {
    return inject(LINK_KEY, 'a');
}
