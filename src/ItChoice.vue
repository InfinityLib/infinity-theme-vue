<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, useId } from 'vue'
import { CHOICE_GROUP_KEY, type ChoiceOption } from './choice-context'

interface Props {
  id?: string
  name?: string
  value: string
  label?: string
  disabled?: boolean
  /** Allow clicking the selected radio again to clear it. */
  clearable?: boolean
  required?: boolean
  invalid?: boolean
  describedby?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  clearable: false,
  required: false,
  invalid: false,
})

const group = inject(CHOICE_GROUP_KEY, null)
const localModel = defineModel<string>()

const model = computed<string | undefined>({
  get: () => (group ? group.model.value : localModel.value),
  set: (value) => {
    if (group) group.model.value = value
    else localModel.value = value
  },
})

const fallbackId = useId()
const inputId = computed(() => props.id ?? fallbackId)
const inputName = computed(() => group?.name.value ?? props.name)
const isDisabled = computed(() => props.disabled || Boolean(group?.disabled.value))
const isRequired = computed(() => props.required || Boolean(group?.required.value))
const isInvalid = computed(() => props.invalid || Boolean(group?.invalid.value))
const isClearable = computed(() =>
  group ? group.clearable.value || props.clearable : props.clearable,
)

const option: ChoiceOption = {
  value: computed(() => props.value),
  disabled: computed(() => isDisabled.value),
  clearable: computed(() => props.clearable),
}

let unregister: (() => void) | null = null

onMounted(() => {
  unregister = group?.register(option) ?? null
})

onBeforeUnmount(() => {
  unregister?.()
})

function onInputClick() {
  if (!isClearable.value) return
  if (model.value !== props.value) return

  // The browser finishes the radio activation after the click handler, so
  // clear on the next microtask to leave the input unchecked.
  queueMicrotask(() => {
    model.value = undefined
  })
}
</script>

<template>
  <label class="it-choice" :for="inputId">
    <input
      :id="inputId"
      v-model="model"
      type="radio"
      :name="inputName"
      :value="value"
      :required="isRequired || undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="props.describedby"
      :disabled="isDisabled"
      @click="onInputClick"
    />
    <span v-if="label || $slots.default"><slot>{{ label }}</slot></span>
  </label>
</template>
