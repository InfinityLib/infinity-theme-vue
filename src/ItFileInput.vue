<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'default' | 'primary'

interface Props {
  /** Accessible name of the picker when no visible label is linked. */
  label: string
  id?: string
  name?: string
  accept?: string
  multiple?: boolean
  invalid?: boolean
  disabled?: boolean
  size?: Size
  variant?: Variant
  describedby?: string
}

const props = withDefaults(defineProps<Props>(), {
  multiple: false,
  invalid: false,
  disabled: false,
  size: 'md',
  variant: 'default',
})

const emit = defineEmits<{ change: [files: File[]] }>()
const model = defineModel<File[]>({ default: () => [] })
const input = ref<HTMLInputElement | null>(null)

const classes = computed(() => [
  'it-file-input',
  `it-file-input-${props.size}`,
  props.variant === 'primary' ? 'it-file-input-primary' : undefined,
  props.invalid ? 'it-file-input-invalid' : undefined,
])

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  const files = target.files ? Array.from(target.files) : []
  model.value = files
  emit('change', files)
}

watch(model, (files) => {
  if (files.length === 0 && input.value) input.value.value = ''
})
</script>

<template>
  <input
    :id="id"
    ref="input"
    type="file"
    :class="classes"
    :name="name"
    :accept="accept"
    :multiple="multiple"
    :disabled="disabled"
    :aria-label="label"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedby"
    @change="onChange"
  />
</template>
