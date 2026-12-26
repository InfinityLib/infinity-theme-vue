<script setup lang="ts">
import { computed, ref, useId, useSlots, watch } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'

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
}

const props = withDefaults(defineProps<Props>(), {
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
})

const model = defineModel<string>()
const slots = useSlots()
const idPrefix = useId()
// Custom combobox popup roles: native select cannot filter or render option slots.
const LISTBOX_ROLE = 'listbox'
const OPTION_ROLE = 'option'
const listboxId = `${idPrefix}-listbox`
const open = ref(false)
const filterQuery = ref('')
const activeIndex = ref(-1)
let editBaseline: string | undefined
let hasBaseline = false

const normalizedQuery = computed(() => filterQuery.value.trim().toLowerCase())

const filteredOptions = computed(() =>
  props.options.filter((option) => option.toLowerCase().includes(normalizedQuery.value)),
)

const showList = computed(
  () => open.value && (filteredOptions.value.length > 0 || Boolean(props.emptyText) || Boolean(slots.empty)),
)

const activeOptionId = computed(() => {
  const option = filteredOptions.value[activeIndex.value]
  return option !== undefined ? optionId(activeIndex.value) : undefined
})

const inputClasses = computed(() => [
  'it-combobox-input',
  'it-input',
  `it-input-${props.size}`,
  props.variant === 'primary' ? 'it-input-primary' : undefined,
  props.invalid ? 'it-input-invalid' : undefined,
])

function optionId(index: number) {
  return `${idPrefix}-option-${index}`
}

function syncFilterToValue() {
  const value = model.value
  const selectedIndex = value ? props.options.indexOf(value) : -1
  filterQuery.value = value && selectedIndex < 0 ? value : ''
  return selectedIndex
}

function closeList() {
  open.value = false
  activeIndex.value = -1
  editBaseline = undefined
  hasBaseline = false
}

function openList() {
  if (props.disabled || open.value) return
  open.value = true
  activeIndex.value = syncFilterToValue()
}

function onInput(event: Event) {
  if (props.disabled) return
  if (!hasBaseline) {
    editBaseline = model.value
    hasBaseline = true
  }
  const value = (event.target as HTMLInputElement).value
  model.value = value
  filterQuery.value = value
  open.value = true
  activeIndex.value = Math.min(0, filteredOptions.value.length - 1)
}

function selectOption(option: string) {
  model.value = option
  closeList()
}

function openListFromClosed(direction: 'down' | 'up') {
  syncFilterToValue()
  const options = filteredOptions.value
  open.value = true
  activeIndex.value = direction === 'down' ? Math.min(0, options.length - 1) : options.length - 1
}

function moveActive(direction: 1 | -1) {
  const options = filteredOptions.value
  if (options.length === 0) return
  if (direction === 1) activeIndex.value = (activeIndex.value + 1) % options.length
  else activeIndex.value = activeIndex.value <= 0 ? options.length - 1 : activeIndex.value - 1
}

function onArrowDown() {
  if (!open.value) {
    openListFromClosed('down')
    return
  }
  moveActive(1)
}

function onArrowUp() {
  if (!open.value) {
    openListFromClosed('up')
    return
  }
  moveActive(-1)
}

function confirmActive() {
  if (!open.value) return
  const option = filteredOptions.value[activeIndex.value]
  if (option !== undefined) selectOption(option)
  else closeList()
}

function cancelEdit() {
  if (!open.value) return
  if (hasBaseline) model.value = editBaseline
  closeList()
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    onArrowDown()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    onArrowUp()
  } else if (event.key === 'Enter') {
    if (open.value) event.preventDefault()
    confirmActive()
  } else if (event.key === 'Escape') {
    if (open.value) event.preventDefault()
    cancelEdit()
  }
}

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) closeList()
  },
)

watch(
  () => props.options,
  () => {
    if (activeIndex.value >= filteredOptions.value.length) {
      activeIndex.value = Math.min(0, filteredOptions.value.length - 1)
    }
  },
  { deep: true },
)
</script>

<template>
  <div class="it-combobox">
    <input
      :id="props.id"
      :value="model ?? ''"
      :class="inputClasses"
      :name="props.name"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      :aria-expanded="showList ? 'true' : 'false'"
      :aria-controls="listboxId"
      :aria-activedescendant="activeOptionId"
      :aria-label="props.label || undefined"
      :aria-describedby="props.describedby"
      :aria-invalid="props.invalid || undefined"
      autocomplete="off"
      @input="onInput"
      @focus="openList"
      @click="openList"
      @blur="closeList"
      @keydown="onKeydown"
    />
    <ul :id="listboxId" class="it-listbox it-combobox-list" :role="LISTBOX_ROLE" :hidden="!showList">
      <li
        v-for="(option, index) in filteredOptions"
        :id="optionId(index)"
        :key="option"
        :role="OPTION_ROLE"
        class="it-listbox-option it-combobox-option"
        :class="{
          'it-listbox-option-active it-combobox-option-active': index === activeIndex,
        }"
        :aria-selected="option === model ? 'true' : 'false'"
        @mousedown.prevent
        @click="selectOption(option)"
        @keydown.enter.prevent="selectOption(option)"
        @keydown.space.prevent="selectOption(option)"
      >
        <slot
          name="option"
          :option="option"
          :index="index"
          :selected="option === model"
          :active="index === activeIndex"
        >
          {{ option }}
        </slot>
      </li>
      <li
        v-if="filteredOptions.length === 0 && (props.emptyText || $slots.empty)"
        class="it-listbox-empty it-combobox-empty"
        role="presentation"
      >
        <slot name="empty">{{ props.emptyText }}</slot>
      </li>
    </ul>
  </div>
</template>
