<script setup lang="ts">
import { computed } from 'vue'

type LabelPlacement = 'end' | 'start' | 'top' | 'bottom'

interface Props {
  steps: string[]
  /** Index of the step in progress, 0-based. */
  current: number
  vertical?: boolean
  /** Where the step label sits relative to its numbered marker. */
  labelPlacement?: LabelPlacement
}

const props = withDefaults(defineProps<Props>(), {
  vertical: false,
  labelPlacement: 'end',
})

const classes = computed(() => [
  'it-steps',
  props.labelPlacement === 'end' ? undefined : `it-steps-label-${props.labelPlacement}`,
  { 'it-steps-vertical': props.vertical },
])
</script>

<template>
  <ol :class="classes">
    <li
      v-for="(step, index) in props.steps"
      :key="`${index}-${step}`"
      class="it-step"
      :aria-current="index === props.current ? 'step' : undefined"
    >
      {{ step }}
    </li>
  </ol>
</template>
