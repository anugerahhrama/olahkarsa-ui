<script setup lang="ts">
import { useSiteLink } from '#landing/context';
import type { SiteLinkTarget } from '#landing/types';
import { computed } from 'vue';

const props = defineProps<{ href: string; target?: SiteLinkTarget }>();

const linkComponent = useSiteLink();
const external = computed(() => props.target === '_blank');
</script>

<template>
    <!-- Tautan tab baru selalu <a> biasa: komponen router (Inertia) tidak menangani target. -->
    <a v-if="external" :href="href" target="_blank" rel="noopener noreferrer">
        <slot />
    </a>
    <component :is="linkComponent" v-else :href="href">
        <slot />
    </component>
</template>
