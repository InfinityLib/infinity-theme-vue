<script setup lang="ts">
import { computed, useId } from 'vue'

type Size = 'sm' | 'md' | 'lg'

interface Props {
  id?: string
  name?: string
  label?: string
  required?: boolean
  invalid?: boolean
  describedby?: string
  disabled?: boolean
  size?: Size
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  invalid: false,
  disabled: false,
  size: 'md',
})

const model = defineModel<boolean>({ default: false })
const fallbackId = useId()
const inputId = computed(() => props.id ?? fallbackId)
const rootClasses = computed(() => ['it-switch', props.size === 'md' ? undefined : `it-switch-${props.size}`])
</script>

<template>
  <label :class="rootClasses" :for="inputId">
    <input
      :id="inputId"
      v-model="model"
      type="checkbox"
      role="switch"
      class="it-switch-control"
      :name="name"
      :required="required || undefined"
      :aria-checked="model"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
      :disabled="disabled"
    />
    <span class="it-switch-track" aria-hidden="true" />
    <span v-if="label || $slots.default" class="it-switch-label"
      ><slot>{{ label }}</slot></span
    >
  </label>
</template>
