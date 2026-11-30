<script setup lang="ts">
import { useAdminLink } from '#admin/context';

defineProps<{ href: string }>();

const linkComponent = useAdminLink();
</script>

<template>
    <component :is="linkComponent" :href="href">
        <slot />
    </component>
</template>
