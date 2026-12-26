<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'
type TagVariant = 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'

interface Props {
  options: string[]
  id?: string
  name?: string
  /** Accessible name when the field is not labelled by an external label. */
  label?: string
  placeholder?: string
  emptyText?: string
  invalid?: boolean
  disabled?: boolean
  size?: Size
  variant?: Variant
  describedby?: string
  /** Minimum number of selected values; defaults to 0. */
  min?: number
  /** Optional maximum number of selected values. */
  max?: number
  /** Semantic colour variant of the selected tags. */
  tagVariant?: TagVariant
}

const props = withDefaults(defineProps<Props>(), {
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
  min: 0,
  tagVariant: 'accent',
})

const model = defineModel<string[]>({ default: () => [] })
const slots = useSlots()
const idPrefix = useId()
// Custom multi-select popup roles: native select cannot render removable tags.
const COMBOBOX_ROLE = 'combobox'
const LISTBOX_ROLE = 'listbox'
const OPTION_ROLE = 'option'
const listboxId = `${idPrefix}-listbox`
const summaryId = `${idPrefix}-summary`
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const open = ref(false)
const activeIndex = ref(-1)
let typeaheadBuffer = ''
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined

const minCount = computed(() => {
  const min = Number.isFinite(props.min) ? Math.trunc(props.min) : 0
  return Math.max(0, min)
})

const maxCount = computed<number>(() => {
  const max = props.max
  if (!Number.isFinite(max)) return Number.POSITIVE_INFINITY
  return Math.max(0, Math.trunc(max as number))
})

const atMin = computed(() => model.value.length <= minCount.value)
const atMax = computed(() => model.value.length >= maxCount.value)

const listVisible = computed(
  () => open.value && (props.options.length > 0 || Boolean(props.emptyText) || Boolean(slots.empty)),
)

const activeOptionId = computed(() => {
  const option = props.options[activeIndex.value]
  return option !== undefined ? optionId(activeIndex.value) : undefined
})

const boxClasses = computed(() => [
  'it-multiselect-box',
  'it-input',
  `it-input-${props.size}`,
  props.variant === 'primary' ? 'it-input-primary' : undefined,
  props.invalid ? 'it-input-invalid' : undefined,
])

const triggerLabel = computed(() => props.label || props.placeholder || 'Options')

const selectedSummary = computed(() => {
  if (model.value.length === 0) return 'No options selected'
  return `${model.value.length} selected: ${model.value.join(', ')}`
})

const describedBy = computed(() => [props.describedby, summaryId].filter(Boolean).join(' '))

const enabledIndices = computed(() =>
  props.options.map((option, index) => (isOptionDisabled(option) ? -1 : index)).filter((index) => index >= 0),
)

function optionId(index: number) {
  return `${idPrefix}-option-${index}`
}

function isSelected(option: string) {
  return model.value.includes(option)
}

function isOptionDisabled(option: string) {
  if (props.disabled) return true
  return isSelected(option) ? atMin.value : atMax.value
}

function openList(index = -1) {
  open.value = true
  activeIndex.value = index
}

function resetTypeahead() {
  typeaheadBuffer = ''
  clearTimeout(typeaheadTimer)
  typeaheadTimer = undefined
}

function closeList() {
  open.value = false
  activeIndex.value = -1
  resetTypeahead()
}

function onTriggerClick() {
  if (open.value) closeList()
  else openList()
}

function onBoxClick() {
  if (props.disabled) return
  const triggerElement = trigger.value as HTMLButtonElement
  triggerElement.focus()
  if (!open.value) openList()
}

function onBoxKeydown(event: KeyboardEvent) {
  if (event.target !== event.currentTarget) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  onBoxClick()
}

function toggleOption(option: string) {
  if (isOptionDisabled(option)) return
  if (isSelected(option)) model.value = model.value.filter((value) => value !== option)
  else model.value = [...model.value, option]
  resetTypeahead()
}

function handleTypeahead(char: string) {
  typeaheadBuffer += char
  clearTimeout(typeaheadTimer)
  typeaheadTimer = setTimeout(() => {
    typeaheadBuffer = ''
    typeaheadTimer = undefined
  }, 500)

  const normalized = typeaheadBuffer.toLowerCase()
  const repeated = [...normalized].every((entry) => entry === normalized[0])
  const query = repeated ? normalized.charAt(0) : normalized
  const enabled = enabledIndices.value
  const matches = (index: number) => (props.options[index] as string).toLowerCase().startsWith(query)

  let match: number | undefined
  if (repeated) {
    const start = Math.max(0, enabled.indexOf(activeIndex.value) + 1)
    const ordered = [...enabled.slice(start), ...enabled.slice(0, start)]
    match = ordered.find(matches)
  } else {
    match = enabled.find(matches)
  }

  if (match === undefined) return
  open.value = true
  activeIndex.value = match
}

function firstEnabledIndex(indices: number[]): number {
  return indices[0] ?? -1
}

function lastEnabledIndex(indices: number[]): number {
  return indices.at(-1) ?? -1
}

function removeValue(value: string, index: number) {
  model.value = model.value.filter((entry) => entry !== value)
  void nextTick(() => {
    const remaining = model.value.length
    if (remaining <= minCount.value) {
      ;(trigger.value as HTMLButtonElement).focus()
      return
    }
    const removeButtons = Array.from(
      (root.value as HTMLElement).querySelectorAll<HTMLButtonElement>('button.it-multiselect-remove'),
    )
    const target = removeButtons[Math.min(index, remaining - 1)] as HTMLButtonElement
    target.focus()
  })
}

function moveActive(indices: number[], direction: 1 | -1) {
  const position = indices.indexOf(activeIndex.value)
  if (position === -1) {
    activeIndex.value = direction === 1 ? firstEnabledIndex(indices) : lastEnabledIndex(indices)
    return
  }
  activeIndex.value = indices[(position + direction + indices.length) % indices.length] as number
}

function stepActive(direction: 1 | -1) {
  const indices = enabledIndices.value
  if (!open.value) {
    openList(direction === 1 ? firstEnabledIndex(indices) : lastEnabledIndex(indices))
    return
  }
  moveActive(indices, direction)
}

function activateActiveOption() {
  const indices = enabledIndices.value
  if (!open.value) {
    openList(firstEnabledIndex(indices))
    return
  }
  const option = props.options[activeIndex.value]
  if (option !== undefined && !isOptionDisabled(option)) toggleOption(option)
}

function onBackspace(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey || atMin.value) return
  event.preventDefault()
  model.value = model.value.slice(0, -1)
}

function handleListControlKey(event: KeyboardEvent) {
  if (open.value && (event.key === 'Home' || event.key === 'End')) {
    event.preventDefault()
    activeIndex.value =
      event.key === 'Home'
        ? firstEnabledIndex(enabledIndices.value)
        : lastEnabledIndex(enabledIndices.value)
    return true
  }
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    closeList()
    return true
  }
  return false
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  const plainKey = !event.ctrlKey && !event.metaKey && !event.altKey
  if (event.key.length > 1 || !plainKey) resetTypeahead()

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    stepActive(event.key === 'ArrowDown' ? 1 : -1)
    return
  }

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    activateActiveOption()
    return
  }

  if (event.key === 'Backspace') {
    onBackspace(event)
    return
  }

  if (handleListControlKey(event)) return

  if (event.key === 'Tab' && open.value) closeList()

  if (event.key.length === 1 && plainKey) {
    handleTypeahead(event.key)
  }
}

onBeforeUnmount(resetTypeahead)

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) closeList()
  },
)

watch(enabledIndices, (indices) => {
  if (!indices.includes(activeIndex.value)) {
    activeIndex.value = firstEnabledIndex(indices)
  }
})
</script>

<template>
  <div
    ref="root"
    class="it-multiselect"
    :class="[
      `it-multiselect-tag-${props.tagVariant}`,
      {
        'it-multiselect-open': open,
        'it-multiselect-disabled': props.disabled,
      },
    ]"
  >
    <div :class="boxClasses" @click="onBoxClick" @keydown="onBoxKeydown">
      <ul v-if="model.length > 0" class="it-multiselect-tags">
        <li v-for="(value, index) in model" :key="value" class="it-multiselect-tag">
          <span class="it-multiselect-tag-label">{{ value }}</span>
          <button
            type="button"
            class="it-multiselect-remove"
            :disabled="props.disabled || atMin"
            :aria-label="`Remove ${value}`"
            @click.stop="removeValue(value, index)"
          >
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
              <path
                d="M2.5 2.5l7 7m0-7l-7 7"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </li>
      </ul>
      <span v-else class="it-multiselect-placeholder">{{ props.placeholder }}</span>
      <button
        :id="props.id"
        ref="trigger"
        type="button"
        class="it-multiselect-toggle"
        :role="COMBOBOX_ROLE"
        aria-haspopup="listbox"
        :aria-expanded="listVisible ? 'true' : 'false'"
        :aria-controls="listboxId"
        :aria-activedescendant="activeOptionId"
        :aria-label="triggerLabel"
        :aria-describedby="describedBy"
        :aria-invalid="props.invalid || undefined"
        :disabled="props.disabled"
        @click.stop="onTriggerClick"
        @keydown="onKeydown"
        @blur="closeList"
      >
        <svg
          class="it-multiselect-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </div>
    <span :id="summaryId" class="it-sr-only">{{ selectedSummary }}</span>
    <ul
      :id="listboxId"
      class="it-listbox it-multiselect-list"
      :role="LISTBOX_ROLE"
      aria-multiselectable="true"
      :hidden="!listVisible"
    >
      <li
        v-for="(option, index) in props.options"
        :id="optionId(index)"
        :key="option"
        :role="OPTION_ROLE"
        class="it-listbox-option it-multiselect-option"
        :class="{
          'it-listbox-option-active it-multiselect-option-active': index === activeIndex,
          'it-multiselect-option-disabled': isOptionDisabled(option),
        }"
        :aria-selected="isSelected(option) ? 'true' : 'false'"
        :aria-disabled="isOptionDisabled(option) ? 'true' : undefined"
        @mousedown.prevent
        @click="toggleOption(option)"
        @keydown.enter.prevent="toggleOption(option)"
        @keydown.space.prevent="toggleOption(option)"
      >
        <span class="it-multiselect-mark" aria-hidden="true"></span>
        <span>
          <slot
            name="option"
            :option="option"
            :index="index"
            :selected="isSelected(option)"
            :disabled="isOptionDisabled(option)"
            :active="index === activeIndex"
          >
            {{ option }}
          </slot>
        </span>
      </li>
      <li
        v-if="props.options.length === 0 && (props.emptyText || $slots.empty)"
        class="it-listbox-empty it-multiselect-empty"
        role="presentation"
      >
        <slot name="empty">{{ props.emptyText }}</slot>
      </li>
    </ul>
    <template v-if="props.name">
      <input
        v-for="value in model"
        :key="value"
        type="hidden"
        :name="props.name"
        :value="value"
        :disabled="props.disabled"
      />
    </template>
  </div>
</template>
