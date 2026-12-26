<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import type { ComponentPublicInstance } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'
type InputMode = 'numeric' | 'text'

interface Props {
  /** Accessible name of the PIN or OTP group. */
  label: string
  length?: number
  id?: string
  name?: string
  invalid?: boolean
  disabled?: boolean
  size?: Size
  variant?: Variant
  describedby?: string
  autocomplete?: string
  inputmode?: InputMode
}

const props = withDefaults(defineProps<Props>(), {
  length: 6,
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
  autocomplete: 'one-time-code',
  inputmode: 'numeric',
})

const model = defineModel<string>({ default: '' })
const idPrefix = useId()
const inputs = ref<(HTMLInputElement | null)[]>([])

const cellCount = computed(() => {
  const length = Number.isFinite(props.length) ? Math.trunc(props.length) : 6
  return Math.max(1, length)
})

const cells = computed(() => Array.from({ length: cellCount.value }, (_, index) => model.value.charAt(index)))

const cellClasses = computed(() => [
  'it-pin-input-cell',
  'it-input',
  `it-input-${props.size}`,
  props.variant === 'primary' ? 'it-input-primary' : undefined,
  props.invalid ? 'it-input-invalid' : undefined,
])

function setInputRef(element: Element | ComponentPublicInstance | null, index: number) {
  inputs.value[index] = element instanceof HTMLInputElement ? element : null
}

function focusCell(index: number) {
  const target = Math.min(Math.max(index, 0), cellCount.value - 1)
  const element = inputs.value[target] as HTMLInputElement
  element.focus()
}

function currentChars() {
  return Array.from({ length: cellCount.value }, (_, index) => model.value.charAt(index))
}

function updateFromChars(chars: string[]) {
  model.value = chars.join('')
}

function applyIncoming(startIndex: number, raw: string) {
  const incoming = Array.from(raw.replace(/\s+/g, ''))
  const chars = currentChars()
  // The model is a compact string without gaps: typing or pasting into an
  // empty cell further right appends at the first free position so the
  // rendered cells and the model stay in sync.
  const effectiveStart = Math.min(startIndex, model.value.length)

  if (incoming.length === 0) {
    chars[effectiveStart] = ''
    updateFromChars(chars)
    return
  }

  let cursor = effectiveStart
  for (const char of incoming) {
    if (cursor >= cellCount.value) break
    chars[cursor] = char
    cursor += 1
  }

  updateFromChars(chars)
  const lastInserted = cursor - 1
  void nextTick(() => focusCell(lastInserted + 1))
}

function onInput(index: number, event: Event) {
  if (props.disabled) return
  applyIncoming(index, (event.target as HTMLInputElement).value)
}

function onPaste(index: number, event: ClipboardEvent) {
  if (props.disabled) return
  event.preventDefault()
  applyIncoming(index, event.clipboardData?.getData('text') ?? '')
}

function onFocus(event: FocusEvent) {
  if (props.disabled) return
  const input = event.target as HTMLInputElement
  input.select()
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (props.disabled) return

  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    focusCell(index - 1)
    return
  }

  if (event.key === 'ArrowRight') {
    event.preventDefault()
    focusCell(index + 1)
    return
  }

  if (event.key === 'Home') {
    event.preventDefault()
    focusCell(0)
    return
  }

  if (event.key === 'End') {
    event.preventDefault()
    focusCell(cellCount.value - 1)
    return
  }

  if (event.key === 'Backspace') {
    event.preventDefault()
    const chars = currentChars()
    if (chars[index]) {
      chars[index] = ''
      updateFromChars(chars)
      focusCell(index - 1)
      return
    }
    chars[Math.max(0, index - 1)] = ''
    updateFromChars(chars)
    focusCell(index - 1)
    return
  }

  if (event.key === 'Delete') {
    event.preventDefault()
    const chars = currentChars()
    chars[index] = ''
    updateFromChars(chars)
  }
}

function cellId(index: number) {
  if (index !== 0) return undefined
  return props.id ?? `${idPrefix}-0`
}
</script>

<template>
  <fieldset class="it-pin-input it-fieldset-plain" :aria-label="props.label">
    <input
      v-for="(char, index) in cells"
      :id="cellId(index)"
      :key="index"
      :ref="(element) => setInputRef(element, index)"
      :value="char"
      :class="cellClasses"
      type="text"
      maxlength="1"
      :inputmode="props.inputmode"
      :autocomplete="index === 0 ? props.autocomplete : 'off'"
      :disabled="props.disabled"
      :aria-label="`Character ${index + 1} of ${cellCount}`"
      :aria-invalid="props.invalid || undefined"
      :aria-describedby="props.describedby"
      @input="onInput(index, $event)"
      @keydown="onKeydown(index, $event)"
      @paste="onPaste(index, $event)"
      @focus="onFocus($event)"
    />
    <input v-if="props.name" type="hidden" :name="props.name" :value="model" :disabled="props.disabled" />
  </fieldset>
</template>
