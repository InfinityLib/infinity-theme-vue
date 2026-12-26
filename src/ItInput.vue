<script setup lang="ts">
import { computed } from 'vue'

type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime-local'
  | 'color'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'

interface Props {
  id?: string
  name?: string
  type?: InputType
  placeholder?: string
  autocomplete?: string
  readonly?: boolean
  required?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  minlength?: number
  maxlength?: number
  pattern?: string
  invalid?: boolean
  disabled?: boolean
  size?: Size
  variant?: Variant
  describedby?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  readonly: false,
  required: false,
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
})

const model = defineModel<string | number>()

const classes = computed(() => [
  'it-input',
  `it-input-${props.size}`,
  props.variant === 'primary' ? 'it-input-primary' : undefined,
  props.invalid ? 'it-input-invalid' : undefined,
])
</script>

<template>
  <input
    :id="props.id"
    v-model="model"
    :name="props.name"
    :type="props.type"
    :placeholder="props.placeholder"
    :autocomplete="props.autocomplete"
    :readonly="props.readonly || undefined"
    :required="props.required || undefined"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :minlength="props.minlength"
    :maxlength="props.maxlength"
    :pattern="props.pattern"
    :disabled="props.disabled"
    :aria-invalid="props.invalid || undefined"
    :aria-describedby="props.describedby"
    :class="classes"
  />
</template>
