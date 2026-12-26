<script setup lang="ts">
type Variant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

interface Props {
  /** Omit for an indeterminate bar. */
  value?: number
  max?: number
  variant?: Variant
  /** Accessible name: a bar alone carries no meaning. */
  label: string
}

withDefaults(defineProps<Props>(), { max: 100, variant: 'accent' })
</script>

<template>
  <progress
    class="it-progress"
    :class="`it-progress-${variant}`"
    :value="value"
    :max="max"
    :aria-label="label"
  />
</template>
