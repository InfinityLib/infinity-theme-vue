<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  id?: string
  name: string
  value: string
  label?: string
  required?: boolean
  invalid?: boolean
  describedby?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  invalid: false,
  disabled: false,
})

const model = defineModel<string>()
const fallbackId = useId()
const inputId = computed(() => props.id ?? fallbackId)
</script>

<template>
  <label class="it-check" :for="inputId">
    <input
      :id="inputId"
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      class="it-radio"
      :required="required || undefined"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
      :disabled="disabled"
    />
    <span v-if="label || $slots.default"><slot>{{ label }}</slot></span>
  </label>
</template>
