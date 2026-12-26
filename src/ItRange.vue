<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  id?: string
  name?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  describedby?: string
}

const props = withDefaults(defineProps<Props>(), {
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
})

const model = defineModel<number>()

const currentValue = computed(() => model.value ?? props.min)

const progress = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return '0%'
  const ratio = ((currentValue.value - props.min) / span) * 100
  return `${Math.min(100, Math.max(0, ratio))}%`
})

const rangeStyle = computed(() => ({ '--it-range-progress': progress.value }))

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber
  model.value = Number.isNaN(value) ? props.min : value
}
</script>

<template>
  <input
    :id="id"
    :name="name"
    type="range"
    :min="min"
    :max="max"
    :step="step"
    :value="currentValue"
    :disabled="disabled"
    :aria-describedby="describedby"
    class="it-range"
    :style="rangeStyle"
    @input="onInput"
  />
</template>
