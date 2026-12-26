<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'

interface Props {
  id?: string
  placeholder?: string
  rows?: number
  maxlength?: number
  /** Shows a live character counter below the textarea. */
  counter?: boolean
  invalid?: boolean
  disabled?: boolean
  size?: Size
  variant?: Variant
  describedby?: string
}

interface CounterState {
  text: string
  atLimit: boolean
}

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<Props>(), {
  rows: 4,
  counter: false,
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
})

const model = defineModel<string>()
const attrs = useAttrs()
const counterId = `${useId()}-counter`

const classes = computed(() => [
  'it-textarea',
  `it-textarea-${props.size}`,
  props.variant === 'primary' ? 'it-textarea-primary' : undefined,
  props.invalid ? 'it-textarea-invalid' : undefined,
])

const length = computed(() => model.value?.length ?? 0)

const counter = computed<CounterState>(() => {
  const limit = props.maxlength
  if (limit === undefined) {
    return { text: String(length.value), atLimit: false }
  }
  return {
    text: `${length.value} / ${limit}`,
    atLimit: length.value >= limit,
  }
})

const describedBy = computed(() => {
  const attrValue = attrs['aria-describedby'] as string | undefined
  return (
    [attrValue, props.describedby, props.counter ? counterId : undefined]
      .filter(Boolean)
      .join(' ') || undefined
  )
})
</script>

<template>
  <div v-if="props.counter" class="it-textarea-field">
    <textarea
      v-bind="$attrs"
      :id="props.id"
      v-model="model"
      :placeholder="props.placeholder"
      :rows="props.rows"
      :maxlength="props.maxlength"
      :disabled="props.disabled"
      :aria-invalid="props.invalid || undefined"
      :aria-describedby="describedBy"
      :class="classes"
    />
    <span
      :id="counterId"
      class="it-textarea-counter"
      :class="{ 'it-textarea-counter-limit': counter.atLimit }"
      aria-live="polite"
    >
      {{ counter.text }}
    </span>
  </div>
  <textarea
    v-else
    v-bind="$attrs"
    :id="props.id"
    v-model="model"
    :placeholder="props.placeholder"
    :rows="props.rows"
    :maxlength="props.maxlength"
    :disabled="props.disabled"
    :aria-invalid="props.invalid || undefined"
    :aria-describedby="describedBy"
    :class="classes"
  />
</template>
