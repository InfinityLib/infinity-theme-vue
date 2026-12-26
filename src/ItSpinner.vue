<script setup lang="ts">
import { computed } from 'vue'

type Variant = 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'current'
type Size = 'sm' | 'md' | 'lg'
type Shape = 'circle' | 'square'

interface Props {
  /** Accessible name announced while loading. Omit when nearby content already announces it. */
  label?: string
  variant?: Variant
  size?: Size
  shape?: Shape
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'accent',
  size: 'md',
  shape: 'circle',
})

const classes = computed(() => [
  'it-spinner',
  `it-spinner-${props.variant}`,
  `it-spinner-${props.size}`,
  `it-spinner-${props.shape}`,
])
</script>

<template>
  <span
    :class="classes"
    :role="props.label ? 'status' : undefined"
    :aria-hidden="props.label ? undefined : 'true'"
  >
    <span v-if="props.label" class="it-sr-only">{{ props.label }}</span>
  </span>
</template>
