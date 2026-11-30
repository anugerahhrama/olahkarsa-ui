<script setup lang="ts">
import { useSiteLink } from '#landing/context';
import type { SiteLinkTarget } from '#landing/types';

defineProps<{ href: string; target?: SiteLinkTarget }>();

const linkComponent = useSiteLink();
</script>

<template>
    <!-- Tautan tab baru selalu <a> biasa: komponen router (Inertia) tidak menangani target. -->
    <a v-if="target === '_blank'" :href="href" target="_blank" rel="noopener noreferrer">
        <slot />
    </a>
    <component :is="linkComponent" v-else :href="href">
        <slot />
    </component>
</template>
