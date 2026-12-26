<script setup lang="ts">
import { computed, provide, shallowRef, watchEffect } from 'vue'
import { CHOICE_GROUP_KEY, type ChoiceOption } from './choice-context'

interface Props {
  /** Accessible name of the radiogroup. */
  label: string
  /** Shared radio name applied to the ItChoice children. */
  name: string
  /** Number of grid columns; defaults to 1. */
  columns?: number
  /** Optional number of explicit grid rows. */
  rows?: number
  /** Allow clicking the selected choice again to clear the selection. */
  clearable?: boolean
  required?: boolean
  invalid?: boolean
  describedby?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  columns: 1,
  clearable: false,
  required: false,
  invalid: false,
  disabled: false,
})

const model = defineModel<string>()
const options = shallowRef<ChoiceOption[]>([])

function register(option: ChoiceOption) {
  options.value = [...options.value, option]
  return () => {
    options.value = options.value.filter((entry) => entry !== option)
  }
}

const firstEnabledValue = computed(
  () => options.value.find((option) => !option.disabled.value)?.value.value,
)

watchEffect(() => {
  if (props.clearable || options.value.some((option) => option.clearable.value)) {
    return
  }

  const current = model.value
  const hasSelection = options.value.some((option) => option.value.value === current)
  if (hasSelection) return

  const first = firstEnabledValue.value
  if (first !== undefined) model.value = first
})

const columnCount = computed(() => {
  const columns = Number.isFinite(props.columns) ? Math.trunc(props.columns) : 1
  return Math.max(1, columns)
})

const rowCount = computed(() => {
  if (props.rows === undefined) return undefined
  const rows = Number.isFinite(props.rows) ? Math.trunc(props.rows) : 1
  return Math.max(1, rows)
})

const columnsClass = computed(() => {
  if (columnCount.value === 2) return 'it-choice-group-2'
  if (columnCount.value === 4) return 'it-choice-group-4'
  return undefined
})

const groupStyle = computed(() => {
  const style: Record<string, string> = {
    '--it-choice-group-columns': String(columnCount.value),
  }
  if (rowCount.value !== undefined) {
    style['--it-choice-group-rows'] = String(rowCount.value)
  }
  return style
})

provide(CHOICE_GROUP_KEY, {
  name: computed(() => props.name),
  disabled: computed(() => props.disabled),
  required: computed(() => props.required),
  invalid: computed(() => props.invalid),
  clearable: computed(() => props.clearable),
  model,
  register,
})
</script>

<template>
  <div
    class="it-choice-group"
    :class="columnsClass"
    :style="groupStyle"
    role="radiogroup"
    :aria-label="props.label"
    :aria-disabled="props.disabled || undefined"
    :aria-required="props.required || undefined"
    :aria-invalid="props.invalid || undefined"
    :aria-describedby="props.describedby"
  >
    <slot />
  </div>
</template>
