<script setup lang="ts">
import { computed } from 'vue'

type Variant = 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'current'
type Size = 'sm' | 'md' | 'lg'
type Shape = 'circle' | 'square'
type Direction = 'ltr' | 'rtl'

interface Props {
  /** Accessible name announced while loading. Omit when nearby content already announces it. */
  label?: string
  /** Number of dots; defaults to 3 and is clamped to at least 1. */
  count?: number
  variant?: Variant
  size?: Size
  shape?: Shape
  /** Order in which the dots pulse: left to right by default, or right to left. */
  direction?: Direction
  /** Fades the dot colour opacity in sync with the size pulse. */
  fade?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  count: 3,
  variant: 'accent',
  size: 'md',
  shape: 'circle',
  direction: 'ltr',
  fade: false,
})

const classes = computed(() => [
  'it-dots',
  `it-dots-${props.variant}`,
  `it-dots-${props.size}`,
  `it-dots-${props.shape}`,
  { 'it-dots-fade': props.fade },
])

const dotCount = computed(() => {
  const count = Number.isFinite(props.count) ? Math.trunc(props.count) : 3
  return Math.max(1, count)
})

const dots = computed(() => Array.from({ length: dotCount.value }, (_, index) => index))

function pulseStep(index: number) {
  return props.direction === 'ltr' ? dotCount.value - 1 - index : index
}
</script>

<template>
  <span
    :class="classes"
    :role="props.label ? 'status' : undefined"
    :aria-hidden="props.label ? undefined : 'true'"
  >
    <span v-if="props.label" class="it-sr-only">{{ props.label }}</span>
    <span
      v-for="index in dots"
      :key="index"
      class="it-dots-dot"
      :style="{ '--it-dots-step': String(pulseStep(index)) }"
    />
  </span>
</template>
