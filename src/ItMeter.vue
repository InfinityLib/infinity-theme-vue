<script setup lang="ts">
interface Props {
  value: number
  min?: number
  max?: number
  low?: number
  high?: number
  optimum?: number
  /** Accessible name: a meter alone carries no meaning. */
  label: string
}

withDefaults(defineProps<Props>(), {
  min: 0,
  max: 100,
})
</script>

<template>
  <meter
    class="it-meter"
    :value="value"
    :min="min"
    :max="max"
    :low="low"
    :high="high"
    :optimum="optimum"
    :aria-label="label"
  />
</template>
