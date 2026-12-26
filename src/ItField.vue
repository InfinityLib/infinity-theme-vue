<script setup lang="ts">
import { computed, useId } from 'vue'

interface Props {
  label: string
  htmlFor?: string
  error?: string
  hint?: string
  required?: boolean
  optional?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  optional: false,
})

const fallbackId = useId()
const fieldId = computed(() => props.htmlFor ?? fallbackId)
const errorId = computed(() => (props.error ? `${fieldId.value}-error` : undefined))
const hintId = computed(() =>
  props.hint && !props.error ? `${fieldId.value}-hint` : undefined,
)
const describedby = computed(() => hintId.value ?? errorId.value)
const invalid = computed(() => Boolean(props.error))
</script>

<template>
  <div class="it-field">
    <div class="it-field-heading">
      <label v-if="props.htmlFor" :for="props.htmlFor" class="it-field-label">{{
        props.label
      }}</label>
      <span v-else class="it-field-label">{{ props.label }}</span>
      <span v-if="props.required" class="it-field-marker it-field-marker-required" aria-hidden="true">
        Required
      </span>
      <span
        v-else-if="props.optional"
        class="it-field-marker it-field-marker-optional"
        aria-hidden="true"
      >
        Optional
      </span>
      <slot name="hint" />
    </div>
    <slot
      v-bind="{
        controlId: fieldId,
        describedby,
        invalid,
        required: props.required,
      }"
    />
    <p v-if="props.error" :id="errorId" class="it-field-error" role="alert">{{ props.error }}</p>
    <p v-else-if="props.hint" :id="hintId" class="it-field-hint">{{ props.hint }}</p>
  </div>
</template>
