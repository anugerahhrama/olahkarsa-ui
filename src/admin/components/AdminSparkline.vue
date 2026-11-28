<script setup lang="ts">
import { sparklinePaths } from '#admin/lib/sparkline';
import { computed, useId } from 'vue';

const props = withDefaults(defineProps<{ values: number[]; height?: number; area?: boolean }>(), {
    height: 48,
    area: true,
});

// Lebar viewBox tetap; SVG direntang penuh lewat preserveAspectRatio="none".
const WIDTH = 200;
// Garis menempati ~60% bawah kotak supaya tetap kalem meski rentang datanya kecil.
const paths = computed(() => sparklinePaths(props.values, WIDTH, props.height, 3, props.height * 0.4));
const gradientId = `admin-spark-${useId()}`;
</script>

<template>
    <svg
        :viewBox="`0 0 ${WIDTH} ${height}`"
        preserveAspectRatio="none"
        class="block w-full"
        :style="{ height: `${height}px` }"
        aria-hidden="true"
        data-testid="admin-sparkline"
    >
        <defs>
            <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="currentColor" stop-opacity="0.18" />
                <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
            </linearGradient>
        </defs>
        <path v-if="area" :d="paths.area" :fill="`url(#${gradientId})`" />
        <path :d="paths.line" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
    </svg>
</template>
