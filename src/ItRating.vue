<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  /** Accessible name of the rating group. */
  label: string
  name?: string
  max?: number
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  max: 5,
  disabled: false,
})

const model = defineModel<number>({ default: 0 })
const idPrefix = useId()
const groupName = computed(() => props.name ?? idPrefix)

const starCount = computed(() => {
  const max = Number.isFinite(props.max) ? Math.trunc(props.max) : 5
  return Math.max(1, max)
})

const stars = computed(() => Array.from({ length: starCount.value }, (_, index) => index + 1))
</script>

<template>
  <div class="it-rating" role="radiogroup" :aria-label="props.label">
    <label
      v-for="star in stars"
      :key="star"
      class="it-rating-option"
      :for="`${idPrefix}-${star}`"
    >
      <input
        :id="`${idPrefix}-${star}`"
        v-model="model"
        type="radio"
        :name="groupName"
        :value="star"
        :disabled="props.disabled"
        :aria-label="`${star} out of ${starCount}`"
      />
      <svg class="it-rating-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12 2l2.9 6.1 6.6.9-4.8 4.7 1.2 6.6L12 17.2 6.1 20.3l1.2-6.6L2.5 9l6.6-.9L12 2z" />
      </svg>
    </label>
  </div>
</template>
