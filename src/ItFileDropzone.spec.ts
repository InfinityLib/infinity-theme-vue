import { mount } from '@vue/test-utils'
import type { DOMWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, test } from 'vitest'

import ItFileDropzone from './ItFileDropzone.vue'

type FileDropzoneProps = {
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
  modelValue?: File[]
}

type FileDropzoneMountOptions = {
  attrs?: Record<string, string>
}

const DEFAULT_LABEL = 'Upload files'
const DEFAULT_TITLE = 'Drop files here or click to browse'

function mountFileDropzone(
  props: Partial<FileDropzoneProps> = {},
  mountOptions: FileDropzoneMountOptions = {},
) {
  return mount(ItFileDropzone, {
    props: { label: DEFAULT_LABEL, ...props },
    ...mountOptions,
  })
}

type FileDropzoneWrapper = ReturnType<typeof mountFileDropzone>

function getInput(wrapper: FileDropzoneWrapper) {
  const inputs = wrapper.findAll('input.it-file-dropzone-input')
  if (inputs.length !== 1) {
    throw new Error(`Expected exactly one file input, found ${inputs.length}`)
  }
  const input = inputs[0]
  if (!input) {
    throw new Error('No file input rendered')
  }
  return input
}

function setInputFiles(input: DOMWrapper<Element>, files: File[] | null) {
  Object.defineProperty(input.element, 'files', {
    value: files,
    configurable: true,
  })
}

function trackInputValueAssignments(input: HTMLInputElement) {
  const assignments: string[] = []
  let currentValue = input.value

  Object.defineProperty(input, 'value', {
    configurable: true,
    get() {
      return currentValue
    },
    set(value: string) {
      assignments.push(value)
      currentValue = value
    },
  })

  return assignments
}

function captureValueAssignmentsDuringMount(mountComponent: () => void) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  const originalGet = descriptor?.get
  const originalSet = descriptor?.set
  if (!descriptor || !originalGet || !originalSet) {
    throw new Error('Expected HTMLInputElement value accessor')
  }

  const assignments: string[] = []
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    configurable: true,
    get: originalGet,
    set(value: string) {
      assignments.push(value)
      originalSet.call(this, value)
    },
  })

  try {
    mountComponent()
  } finally {
    Object.defineProperty(HTMLInputElement.prototype, 'value', descriptor)
  }

  return assignments
}

async function selectFiles(wrapper: FileDropzoneWrapper, files: File[] | null) {
  const input = getInput(wrapper)
  setInputFiles(input, files)
  await input.trigger('change')
}

function makeFiles(...entries: Array<[name: string, content: string]>) {
  return entries.map(
    ([name, content]) => new File([content], name, { type: 'text/plain' }),
  )
}

function createDragEvent(type: string, files: File[] | null) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  if (files !== null) {
    Object.defineProperty(event, 'dataTransfer', {
      value: { files },
    })
  }
  return event
}

async function dispatchDrag(
  wrapper: FileDropzoneWrapper,
  type: string,
  files: File[] | null = [],
) {
  const event = createDragEvent(type, files)
  wrapper.element.dispatchEvent(event)
  await nextTick()
  return event
}

describe('ItFileDropzone', () => {
  test('renders a root label wrapping one native file input', () => {
    const wrapper = mountFileDropzone()

    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.classes()).toContain('it-file-dropzone')

    const input = getInput(wrapper)
    expect(input.element.tagName).toBe('INPUT')
    expect(input.attributes('type')).toBe('file')

    const inputId = input.attributes('id')
    expect(inputId).toBeTruthy()
    expect(wrapper.attributes('for')).toBe(inputId)
  })

  test('uses the provided id on the input and binds the label for to it', () => {
    const wrapper = mountFileDropzone({ id: 'attachments-input' })
    const input = getInput(wrapper)

    expect(input.attributes('id')).toBe('attachments-input')
    expect(wrapper.attributes('for')).toBe('attachments-input')
  })

  test('maps label, name, accept, multiple, disabled and describedby to input attributes', () => {
    const wrapper = mountFileDropzone({
      label: 'Attach evidence',
      name: 'attachments',
      accept: '.pdf,image/*',
      multiple: true,
      disabled: true,
      describedby: 'attachments-hint',
    })
    const input = getInput(wrapper)

    expect(input.attributes('aria-label')).toBe('Attach evidence')
    expect(input.attributes('name')).toBe('attachments')
    expect(input.attributes('accept')).toBe('.pdf,image/*')
    expect(input.attributes('multiple')).toBeDefined()
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('aria-describedby')).toBe('attachments-hint')
  })

  test('omits optional input attributes and boolean flags by default', () => {
    const wrapper = mountFileDropzone()
    const input = getInput(wrapper)

    expect(input.attributes('aria-label')).toBe(DEFAULT_LABEL)
    expect(input.attributes('name')).toBeUndefined()
    expect(input.attributes('accept')).toBeUndefined()
    expect(input.attributes('multiple')).toBeUndefined()
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-describedby')).toBeUndefined()
    expect(input.attributes('aria-invalid')).toBeUndefined()
  })

  test('renders the default title, custom titles and an optional hint', () => {
    const byDefault = mountFileDropzone()
    expect(byDefault.text()).toContain(DEFAULT_TITLE)
    expect(byDefault.find('.it-file-dropzone-hint').exists()).toBe(false)

    const custom = mountFileDropzone({
      title: 'Upload your documents',
      hint: 'PDF or PNG up to 5 MB',
    })
    expect(custom.text()).toContain('Upload your documents')
    expect(custom.text()).not.toContain(DEFAULT_TITLE)
    const hint = custom.find('.it-file-dropzone-hint')
    expect(hint.exists()).toBe(true)
    expect(hint.text()).toBe('PDF or PNG up to 5 MB')
  })

  test('links the input aria-describedby to the hint id when a hint is provided', () => {
    const wrapper = mountFileDropzone({ hint: 'PDF or PNG up to 5 MB' })
    const hint = wrapper.find('.it-file-dropzone-hint')
    const hintId = hint.attributes('id')

    expect(hintId).toBeTruthy()
    const describedby = getInput(wrapper).attributes('aria-describedby') ?? ''
    expect(describedby.split(/\s+/)).toContain(hintId)
  })

  test('combines describedby with the hint id when both are provided', () => {
    const wrapper = mountFileDropzone({
      hint: 'PDF or PNG up to 5 MB',
      describedby: 'upload-help',
    })
    const hintId = wrapper.find('.it-file-dropzone-hint').attributes('id')

    expect(hintId).toBeTruthy()
    const describedby = getInput(wrapper).attributes('aria-describedby') ?? ''
    const tokens = describedby.split(/\s+/).filter(Boolean)
    expect(tokens).toContain('upload-help')
    expect(tokens).toContain(hintId)
  })

  test('uses describedby alone or omits aria-describedby when there is no hint', () => {
    const described = mountFileDropzone({ describedby: 'upload-help' })
    const neither = mountFileDropzone()

    expect(getInput(described).attributes('aria-describedby')).toBe('upload-help')
    expect(getInput(neither).attributes('aria-describedby')).toBeUndefined()
  })

  test('does not render a files summary before a selection', () => {
    const wrapper = mountFileDropzone()

    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(false)
  })

  test('shows the files summary immediately when mounted with a modelValue', () => {
    const single = mountFileDropzone({
      modelValue: makeFiles(['existing.pdf', 'existing']),
    })
    const singleSummary = single.find('.it-file-dropzone-files')
    expect(singleSummary.exists()).toBe(true)
    expect(singleSummary.text()).toBe('existing.pdf')

    const files = makeFiles(['a.csv', 'a'], ['b.csv', 'b'])
    const multiple = mountFileDropzone({ modelValue: files, multiple: true })
    const multipleSummary = multiple.find('.it-file-dropzone-files')
    expect(multipleSummary.exists()).toBe(true)
    expect(multipleSummary.text()).toContain('2 files selected: a.csv, b.csv')
  })

  test('changing modelValue to an empty array removes the summary', async () => {
    const wrapper = mountFileDropzone({
      modelValue: makeFiles(['existing.pdf', 'existing']),
    })
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(true)

    await wrapper.setProps({ modelValue: [] })

    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(false)
  })

  test('clears the native input value exactly once when modelValue becomes empty', async () => {
    const wrapper = mountFileDropzone({
      modelValue: makeFiles(['existing.pdf', 'existing']),
    })
    const assignments = trackInputValueAssignments(
      getInput(wrapper).element as HTMLInputElement,
    )

    await wrapper.setProps({ modelValue: [] })

    expect(assignments).toEqual([''])
  })

  test('does not assign the native input value when modelValue changes from empty to files', async () => {
    const wrapper = mountFileDropzone({ modelValue: [] })
    const assignments = trackInputValueAssignments(
      getInput(wrapper).element as HTMLInputElement,
    )
    const files = makeFiles(['new.pdf', 'new'])

    await wrapper.setProps({ modelValue: files })

    expect(assignments).toEqual([])
  })

  test('does not clear the native input value on mount with an empty model', () => {
    const fromEmptyArray = captureValueAssignmentsDuringMount(() => {
      mountFileDropzone({ modelValue: [] })
    })
    expect(fromEmptyArray).toEqual([])

    const fromDefault = captureValueAssignmentsDuringMount(() => {
      mountFileDropzone()
    })
    expect(fromDefault).toEqual([])
  })

  test('selecting one file emits update:modelValue then change with the File array and shows its name', async () => {
    const files = makeFiles(['report.pdf', 'report'])
    const wrapper = mountFileDropzone()

    await selectFiles(wrapper, files)

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    const modelPayload = modelValue![0][0] as File[]
    expect(Array.isArray(modelPayload)).toBe(true)
    expect(modelPayload).toHaveLength(1)
    expect(modelPayload[0]).toBe(files[0])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    const payload = emitted![0][0] as File[]
    expect(Array.isArray(payload)).toBe(true)
    expect(payload).toHaveLength(1)
    expect(payload[0]).toBe(files[0])

    const summary = wrapper.find('.it-file-dropzone-files')
    expect(summary.exists()).toBe(true)
    expect(summary.text()).toBe('report.pdf')
    expect(summary.attributes('role')).toBe('status')
  })

  test('selecting multiple files emits all of them and shows the summary', async () => {
    const files = makeFiles(['a.csv', 'a'], ['b.csv', 'b'])
    const wrapper = mountFileDropzone({ multiple: true })

    await selectFiles(wrapper, files)

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual(files)

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    expect(emitted![0][0]).toEqual(files)

    const summary = wrapper.find('.it-file-dropzone-files')
    expect(summary.exists()).toBe(true)
    expect(summary.text()).toContain('2 files selected: a.csv, b.csv')
  })

  test('clearing the selection emits an empty array and removes the summary', async () => {
    const files = makeFiles(['a.csv', 'a'], ['b.csv', 'b'])
    const wrapper = mountFileDropzone({ multiple: true })

    await selectFiles(wrapper, files)
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(true)

    await selectFiles(wrapper, [])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(2)
    expect(modelValue![0][0]).toEqual(files)
    expect(modelValue![1][0]).toEqual([])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(2)
    expect(emitted![0][0]).toEqual(files)
    expect(emitted![1][0]).toEqual([])
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(false)
  })

  test('picker change with null files emits empty arrays and removes the summary', async () => {
    const wrapper = mountFileDropzone({
      multiple: true,
      modelValue: makeFiles(['a.csv', 'a'], ['b.csv', 'b']),
    })
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(true)

    await selectFiles(wrapper, null)

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual([])
    expect(wrapper.emitted('change')).toHaveLength(1)
    expect(wrapper.emitted('change')![0][0]).toEqual([])
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(false)
  })

  test('dragenter adds the dragover class and dragleave removes it', async () => {
    const wrapper = mountFileDropzone()
    const files = makeFiles(['dragged.txt', 'dragged'])

    await dispatchDrag(wrapper, 'dragenter', files)
    expect(wrapper.classes()).toContain('it-file-dropzone-dragover')

    await dispatchDrag(wrapper, 'dragleave', files)
    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')
  })

  test('tracks nested dragenter and dragleave depth before removing dragover', async () => {
    const wrapper = mountFileDropzone()
    const files = makeFiles(['dragged.txt', 'dragged'])

    await dispatchDrag(wrapper, 'dragenter', files)
    expect(wrapper.classes()).toContain('it-file-dropzone-dragover')

    await dispatchDrag(wrapper, 'dragenter', files)
    expect(wrapper.classes()).toContain('it-file-dropzone-dragover')

    await dispatchDrag(wrapper, 'dragleave', files)
    expect(wrapper.classes()).toContain('it-file-dropzone-dragover')

    await dispatchDrag(wrapper, 'dragleave', files)
    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')
  })

  test('dropping files removes dragover, emits change and updates the summary', async () => {
    const files = makeFiles(['dropped.txt', 'dropped'])
    const wrapper = mountFileDropzone()

    await dispatchDrag(wrapper, 'dragenter', files)
    expect(wrapper.classes()).toContain('it-file-dropzone-dragover')

    const event = await dispatchDrag(wrapper, 'drop', files)

    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')
    expect(event.defaultPrevented).toBe(true)

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual(files)

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    const payload = emitted![0][0] as File[]
    expect(Array.isArray(payload)).toBe(true)
    expect(payload).toEqual(files)

    const summary = wrapper.find('.it-file-dropzone-files')
    expect(summary.exists()).toBe(true)
    expect(summary.text()).toBe('dropped.txt')
  })

  test('dropping multiple files without multiple keeps only the first file', async () => {
    const files = makeFiles(['first.txt', '1'], ['second.txt', '2'])
    const wrapper = mountFileDropzone({ multiple: false })

    await dispatchDrag(wrapper, 'drop', files)

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual([files[0]])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    const payload = emitted![0][0] as File[]
    expect(payload).toEqual([files[0]])

    const summary = wrapper.find('.it-file-dropzone-files')
    expect(summary.exists()).toBe(true)
    expect(summary.text()).toContain('first.txt')
    expect(summary.text()).not.toContain('second.txt')
  })

  test('dropping multiple files with multiple keeps both in order', async () => {
    const files = makeFiles(['first.txt', '1'], ['second.txt', '2'])
    const wrapper = mountFileDropzone({ multiple: true })

    await dispatchDrag(wrapper, 'drop', files)

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual(files)

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    const payload = emitted![0][0] as File[]
    expect(payload).toEqual(files)
    expect(payload[0]).toBe(files[0])
    expect(payload[1]).toBe(files[1])

    const summary = wrapper.find('.it-file-dropzone-files')
    expect(summary.text()).toContain('2 files selected: first.txt, second.txt')
  })

  test('dropping files uses DataTransfer to populate the hidden input in order', async () => {
    const files = makeFiles(['first.txt', '1'], ['second.txt', '2'])
    const addedFiles: File[] = []
    class DataTransferStub {
      readonly transferredFiles: File[] = []
      readonly items = {
        add: (file: File) => {
          addedFiles.push(file)
          this.transferredFiles.push(file)
        },
      }

      get files() {
        return this.transferredFiles
      }
    }

    const globalScope = globalThis as unknown as { DataTransfer: unknown }
    const windowScope =
      typeof window === 'undefined'
        ? undefined
        : (window as unknown as { DataTransfer: unknown })
    const originalGlobalDataTransfer = globalScope.DataTransfer
    const originalWindowDataTransfer = windowScope?.DataTransfer

    globalScope.DataTransfer = DataTransferStub
    if (windowScope && windowScope !== globalScope) {
      windowScope.DataTransfer = DataTransferStub
    }

    try {
      const wrapper = mountFileDropzone({ multiple: true })

      await dispatchDrag(wrapper, 'drop', files)

      expect(addedFiles).toEqual(files)
      expect(addedFiles[0]).toBe(files[0])
      expect(addedFiles[1]).toBe(files[1])

      expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
      expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(files)
      expect(wrapper.emitted('change')).toHaveLength(1)
      expect(wrapper.emitted('change')![0][0]).toEqual(files)

      const input = getInput(wrapper).element as HTMLInputElement
      expect(input.files).toHaveLength(2)
      expect(input.files?.[0]).toBe(files[0])
      expect(input.files?.[1]).toBe(files[1])
    } finally {
      globalScope.DataTransfer = originalGlobalDataTransfer
      if (windowScope && windowScope !== globalScope) {
        windowScope.DataTransfer = originalWindowDataTransfer
      }
    }
  })

  test('dropping without files emits nothing and does not add dragover', async () => {
    const wrapper = mountFileDropzone()

    await dispatchDrag(wrapper, 'drop', [])
    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')

    await dispatchDrag(wrapper, 'drop', null)
    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')

    const nullFilesEvent = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(nullFilesEvent, 'dataTransfer', {
      value: { files: null },
    })
    wrapper.element.dispatchEvent(nullFilesEvent)
    await nextTick()
    expect(wrapper.classes()).not.toContain('it-file-dropzone-dragover')

    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('.it-file-dropzone-files').exists()).toBe(false)
  })

  test('invalid adds the root invalid class and aria-invalid only when true', () => {
    const byDefault = mountFileDropzone()
    const explicitFalse = mountFileDropzone({ invalid: false })
    const invalid = mountFileDropzone({ invalid: true })

    for (const wrapper of [byDefault, explicitFalse]) {
      expect(wrapper.classes()).not.toContain('it-file-dropzone-invalid')
      expect(getInput(wrapper).attributes('aria-invalid')).toBeUndefined()
    }

    expect(invalid.classes()).toContain('it-file-dropzone-invalid')
    expect(getInput(invalid).attributes('aria-invalid')).toBe('true')
  })

  test('disabled adds the root disabled class, disables the input and blocks drag and drop', async () => {
    const byDefault = mountFileDropzone()
    const disabled = mountFileDropzone({ disabled: true })
    const files = makeFiles(['blocked.txt', 'blocked'])

    expect(byDefault.classes()).not.toContain('it-file-dropzone-disabled')
    expect(getInput(byDefault).attributes('disabled')).toBeUndefined()

    expect(disabled.classes()).toContain('it-file-dropzone-disabled')
    expect(getInput(disabled).attributes('disabled')).toBeDefined()

    await dispatchDrag(disabled, 'dragenter', files)
    expect(disabled.classes()).not.toContain('it-file-dropzone-dragover')

    await dispatchDrag(disabled, 'dragleave', files)
    expect(disabled.classes()).not.toContain('it-file-dropzone-dragover')

    await dispatchDrag(disabled, 'drop', files)
    expect(disabled.classes()).not.toContain('it-file-dropzone-dragover')
    expect(disabled.emitted('change')).toBeUndefined()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    expect(disabled.find('.it-file-dropzone-files').exists()).toBe(false)
    expect((getInput(disabled).element as HTMLInputElement).files?.length ?? 0).toBe(0)
  })

  test('passes extra attributes such as class through to the root label', () => {
    const wrapper = mountFileDropzone({}, { attrs: { class: 'custom-dropzone' } })

    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.classes()).toContain('it-file-dropzone')
    expect(wrapper.classes()).toContain('custom-dropzone')
  })

  test('emits nothing on mount or prop changes and emits update:modelValue then change from selection or drop', async () => {
    const wrapper = mountFileDropzone()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      label: 'New label',
      title: 'New title',
      hint: 'New hint',
      id: 'new-id',
      name: 'files',
      accept: '.txt',
      multiple: true,
      invalid: true,
      disabled: true,
      describedby: 'help',
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      title: undefined,
      hint: undefined,
      invalid: false,
      disabled: false,
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const files = makeFiles(['one.txt', '1'])
    await selectFiles(wrapper, files)

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(files)
    expect(wrapper.emitted('change')).toHaveLength(1)
    expect(wrapper.emitted('change')![0][0]).toEqual(files)

    const dropped = makeFiles(['two.txt', '2'])
    await dispatchDrag(wrapper, 'drop', dropped)

    expect(wrapper.emitted('update:modelValue')).toHaveLength(2)
    expect(wrapper.emitted('update:modelValue')![1][0]).toEqual(dropped)
    expect(wrapper.emitted('change')).toHaveLength(2)
    expect(wrapper.emitted('change')![1][0]).toEqual(dropped)
    expect(wrapper.emitted('click')).toBeUndefined()
  })
})
