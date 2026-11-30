<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "#admin/lib/utils"

// Default h2: kartu biasanya langsung di bawah judul halaman (h1). Kartu bersarang → as="h3".
const props = withDefaults(defineProps<{
  class?: HTMLAttributes["class"]
  as?: "h2" | "h3" | "h4" | "div"
}>(), { as: "h2" })
</script>

<template>
  <component
    :is="props.as"
    data-slot="card-title"
    :class="cn('leading-none font-semibold', props.class)"
  >
    <slot />
  </component>
</template>
