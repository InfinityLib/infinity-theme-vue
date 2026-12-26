<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  id?: string
  name?: string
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

const model = defineModel<boolean>({ default: false })
const fallbackId = useId()
const inputId = computed(() => props.id ?? fallbackId)
</script>

<template>
  <label class="it-check" :for="inputId">
    <input
      :id="inputId"
      v-model="model"
      type="checkbox"
      class="it-checkbox"
      :name="name"
      :required="required || undefined"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
      :disabled="disabled"
    />
    <span v-if="label || $slots.default"><slot>{{ label }}</slot></span>
  </label>
</template>
