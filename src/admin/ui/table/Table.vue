<script setup lang="ts">
import type { HTMLAttributes, StyleValue } from "vue"
import { cn } from "#admin/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  /** Gaya `<table>` (atribut lain, mis. `style`, jatuh ke kontainer gulir). Dipakai AdminDataTable untuk lebar kolom. */
  tableStyle?: StyleValue
}>()
</script>

<template>
  <div data-slot="table-container" class="relative w-full overflow-auto">
    <table data-slot="table" :style="props.tableStyle" :class="cn('w-full caption-bottom text-sm', props.class)">
      <slot />
    </table>
  </div>
</template>
