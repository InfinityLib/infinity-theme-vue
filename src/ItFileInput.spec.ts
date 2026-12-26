import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItFileInput from './ItFileInput.vue'

type FileInputProps = {
  label: string
  id?: string
  name?: string
  accept?: string
  multiple?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'primary'
  invalid?: boolean
  describedby?: string
  modelValue?: File[]
}

function mountFileInput(props: Omit<FileInputProps, 'label'> = {}) {
  return mount(ItFileInput, { props: { label: 'Upload file', ...props } })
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

describe('ItFileInput', () => {
  test('renders a bare native file input with the default classes', () => {
    const wrapper = mountFileInput()

    expect(wrapper.element.tagName).toBe('INPUT')
    expect(wrapper.attributes('type')).toBe('file')
    expect(wrapper.classes()).toContain('it-file-input')
    expect(wrapper.classes()).toContain('it-file-input-md')
    expect(wrapper.classes()).not.toContain('it-file-input-sm')
    expect(wrapper.classes()).not.toContain('it-file-input-lg')
    expect(wrapper.findAll('span')).toHaveLength(0)
  })

  test('exposes label as the accessible name via aria-label', () => {
    const wrapper = mountFileInput()

    expect(wrapper.attributes('aria-label')).toBe('Upload file')
  })

  test.each(['sm', 'md', 'lg'])('applies only the size class for %s', (size) => {
    const wrapper = mountFileInput({ size: size as FileInputProps['size'] })

    const otherSizes = ['sm', 'md', 'lg'].filter((candidate) => candidate !== size)
    expect(wrapper.classes()).toContain(`it-file-input-${size}`)
    for (const other of otherSizes) {
      expect(wrapper.classes()).not.toContain(`it-file-input-${other}`)
    }
  })

  test('the primary variant adds it-file-input-primary and it is absent by default', () => {
    const byDefault = mountFileInput()
    const explicitDefault = mountFileInput({ variant: 'default' })
    const primary = mountFileInput({ variant: 'primary' })

    expect(byDefault.classes()).not.toContain('it-file-input-primary')
    expect(explicitDefault.classes()).not.toContain('it-file-input-primary')
    expect(primary.classes()).toContain('it-file-input-primary')
  })

  test('invalid adds it-file-input-invalid and aria-invalid, absent otherwise', () => {
    const valid = mountFileInput()
    const invalid = mountFileInput({ invalid: true })

    expect(valid.classes()).not.toContain('it-file-input-invalid')
    expect(valid.attributes('aria-invalid')).toBeUndefined()
    expect(invalid.classes()).toContain('it-file-input-invalid')
    expect(invalid.attributes('aria-invalid')).toBe('true')
  })

  test('passes id, name and accept through and omits them otherwise', () => {
    const withAttributes = mountFileInput({
      id: 'avatar-input',
      name: 'avatar',
      accept: 'image/*',
    })
    const without = mountFileInput()

    expect(withAttributes.attributes('id')).toBe('avatar-input')
    expect(withAttributes.attributes('name')).toBe('avatar')
    expect(withAttributes.attributes('accept')).toBe('image/*')
    expect(without.attributes('id')).toBeUndefined()
    expect(without.attributes('name')).toBeUndefined()
    expect(without.attributes('accept')).toBeUndefined()
  })

  test('describedby maps to aria-describedby and is absent otherwise', () => {
    const withDescribedBy = mountFileInput({ describedby: 'avatar-hint' })
    const without = mountFileInput()

    expect(withDescribedBy.attributes('aria-describedby')).toBe('avatar-hint')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test('multiple is present only when true', () => {
    const single = mountFileInput()
    const multiple = mountFileInput({ multiple: true })

    expect(single.attributes('multiple')).toBeUndefined()
    expect(multiple.attributes('multiple')).toBeDefined()
  })

  test('disabled is present only when true', () => {
    const enabled = mountFileInput()
    const disabled = mountFileInput({ disabled: true })

    expect(enabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('disabled')).toBeDefined()
  })

  test('emits update:modelValue then change with a real array of the selected File instances', async () => {
    const files = [
      new File(['first'], 'first.txt', { type: 'text/plain' }),
      new File(['second'], 'second.txt', { type: 'text/plain' }),
    ]
    const wrapper = mountFileInput()

    Object.defineProperty(wrapper.element, 'files', { value: files, configurable: true })
    await wrapper.trigger('change')

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    const modelPayload = modelValue![0][0] as File[]
    expect(Array.isArray(modelPayload)).toBe(true)
    expect(modelPayload).toHaveLength(2)
    expect(modelPayload[0]).toBe(files[0])
    expect(modelPayload[1]).toBe(files[1])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    const payload = emitted![0][0] as File[]
    expect(Array.isArray(payload)).toBe(true)
    expect(payload).toHaveLength(2)
    expect(payload[0]).toBe(files[0])
    expect(payload[1]).toBe(files[1])
  })

  test('emits update:modelValue and change with an empty array when there are no files', async () => {
    const wrapper = mountFileInput()

    Object.defineProperty(wrapper.element, 'files', { value: [], configurable: true })
    await wrapper.trigger('change')

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual([])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    expect(emitted![0][0]).toEqual([])
  })

  test('emits update:modelValue and change with an empty array when files is null', async () => {
    const wrapper = mountFileInput()

    Object.defineProperty(wrapper.element, 'files', { value: null, configurable: true })
    await wrapper.trigger('change')

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])

    const modelValue = wrapper.emitted('update:modelValue')
    expect(modelValue).toHaveLength(1)
    expect(modelValue![0][0]).toEqual([])

    const emitted = wrapper.emitted('change')
    expect(emitted).toHaveLength(1)
    expect(emitted![0][0]).toEqual([])
  })

  test('emits nothing on mount and emits update:modelValue then change on selection', async () => {
    const wrapper = mountFileInput()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const files = [new File(['data'], 'data.txt', { type: 'text/plain' })]
    Object.defineProperty(wrapper.element, 'files', {
      value: files,
      configurable: true,
    })
    await wrapper.trigger('change')

    expect(Object.keys(wrapper.emitted())).toEqual(['update:modelValue', 'change'])
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(files)
    expect(wrapper.emitted('change')).toHaveLength(1)
    expect(wrapper.emitted('change')![0][0]).toEqual(files)
  })

  test('clears the native input value exactly once when modelValue becomes empty', async () => {
    const wrapper = mountFileInput({
      modelValue: [new File(['data'], 'data.txt', { type: 'text/plain' })],
    })
    const assignments = trackInputValueAssignments(wrapper.element as HTMLInputElement)

    await wrapper.setProps({ modelValue: [] })

    expect(assignments).toEqual([''])
  })

  test('does not assign the native input value when modelValue changes from empty to files', async () => {
    const wrapper = mountFileInput({ modelValue: [] })
    const assignments = trackInputValueAssignments(wrapper.element as HTMLInputElement)
    const files = [new File(['data'], 'data.txt', { type: 'text/plain' })]

    await wrapper.setProps({ modelValue: files })

    expect(assignments).toEqual([])
  })

  test('does not clear the native input value on mount with an empty model', () => {
    const fromEmptyArray = captureValueAssignmentsDuringMount(() => {
      mountFileInput({ modelValue: [] })
    })
    expect(fromEmptyArray).toEqual([])

    const fromDefault = captureValueAssignmentsDuringMount(() => {
      mountFileInput()
    })
    expect(fromDefault).toEqual([])
  })
})
