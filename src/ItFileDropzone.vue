<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

interface Props {
  /** Accessible name of the file input. */
  label: string
  title?: string
  hint?: string
  id?: string
  name?: string
  accept?: string
  multiple?: boolean
  invalid?: boolean
  disabled?: boolean
  describedby?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Drop files here or click to browse',
  multiple: false,
  invalid: false,
  disabled: false,
})

const emit = defineEmits<{ change: [files: File[]] }>()
const model = defineModel<File[]>({ default: () => [] })

const input = ref<HTMLInputElement | null>(null)
const fallbackId = useId()
const inputId = computed(() => props.id ?? fallbackId)
const hintId = computed(() => `${inputId.value}-hint`)
const describedBy = computed(
  () => [props.describedby, props.hint ? hintId.value : undefined].filter(Boolean).join(' ') || undefined,
)
const dragging = ref(false)
let dragDepth = 0

const fileSummary = computed(() => {
  const files = model.value
  if (files.length === 0) return ''
  if (files.length === 1) return (files[0] as File).name
  return `${files.length} files selected: ${files.map((file) => file.name).join(', ')}`
})

function setFiles(files: File[]) {
  model.value = files
  emit('change', files)
}

watch(model, (files) => {
  if (files.length === 0 && input.value) input.value.value = ''
})

function onChange() {
  const files = Array.from((input.value as HTMLInputElement).files ?? [])
  setFiles(files)
}

function onDragEnter() {
  if (props.disabled) return
  dragDepth += 1
  dragging.value = true
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) dragging.value = false
}

function onDrop(event: DragEvent) {
  dragDepth = 0
  dragging.value = false
  if (props.disabled) return

  const allFiles = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : []
  const files = props.multiple ? allFiles : allFiles.slice(0, 1)
  if (files.length === 0) return

  try {
    const transfer = new DataTransfer()
    for (const file of files) {
      transfer.items.add(file)
    }
    const inputElement = input.value as HTMLInputElement
    inputElement.files = transfer.files
  } catch {
    // Some browsers or test environments refuse programmatic files.
  }

  setFiles(files)
}
</script>

<template>
  <label
    :for="inputId"
    class="it-file-dropzone"
    :class="{
      'it-file-dropzone-dragover': dragging,
      'it-file-dropzone-invalid': props.invalid,
      'it-file-dropzone-disabled': props.disabled,
    }"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <input
      :id="inputId"
      ref="input"
      class="it-file-dropzone-input"
      type="file"
      :name="props.name"
      :accept="props.accept"
      :multiple="props.multiple"
      :disabled="props.disabled"
      :aria-label="props.label"
      :aria-invalid="props.invalid || undefined"
      :aria-describedby="describedBy"
      @change="onChange"
    />
    <span class="it-file-dropzone-icon" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="M12 16V4m0 0L7 9m5-5 5 5" />
        <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      </svg>
    </span>
    <span class="it-file-dropzone-body">
      <span class="it-file-dropzone-title">{{ props.title }}</span>
      <span v-if="props.hint" :id="hintId" class="it-file-dropzone-hint">{{ props.hint }}</span>
      <output v-if="fileSummary" class="it-file-dropzone-files">
        {{ fileSummary }}
      </output>
    </span>
  </label>
</template>
