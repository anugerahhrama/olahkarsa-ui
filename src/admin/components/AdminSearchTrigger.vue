<script setup lang="ts">
import { Search } from '@lucide/vue';
import { useEventListener } from '@vueuse/core';
import { computed } from 'vue';

withDefaults(defineProps<{ placeholder?: string; shortcut?: boolean }>(), {
    placeholder: 'Search…',
    shortcut: true,
});

const emit = defineEmits<{ open: [] }>();

const isMac = computed(() => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform));

// ⌘K / Ctrl+K membuka pencarian. Command palette-nya disediakan app (event `open`).
useEventListener(typeof window === 'undefined' ? undefined : window, 'keydown', (event: KeyboardEvent) => {
    if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        emit('open');
    }
});
</script>

<template>
    <button
        type="button"
        class="inline-flex h-9 w-full max-w-sm items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        data-testid="admin-search-trigger"
        @click="emit('open')"
    >
        <Search class="size-4 shrink-0" aria-hidden="true" />
        <span class="truncate">{{ placeholder }}</span>
        <kbd
            v-if="shortcut"
            class="pointer-events-none ml-auto hidden h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium sm:inline-flex"
        >
            {{ isMac ? '⌘' : 'Ctrl' }}K
        </kbd>
    </button>
</template>
