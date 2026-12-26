<script setup lang="ts">
type Variant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'ghost'

interface Props {
  variant?: Variant
  /** Adds role="status" so a message announced later is read out. */
  live?: boolean
}

const props = withDefaults(defineProps<Props>(), { variant: 'info', live: false })
</script>

<template>
  <div
    class="it-alert"
    :class="`it-alert-${props.variant}`"
    :role="props.live ? 'status' : undefined"
  >
    <slot />
  </div>
</template>
