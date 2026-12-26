import { mount } from '@vue/test-utils'
import type { DOMWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, test, vi } from 'vitest'

import ItPinInput from './ItPinInput.vue'

type PinInputSize = 'sm' | 'md' | 'lg'
type PinInputVariant = 'default' | 'primary'
type PinInputInputMode = 'numeric' | 'text'

type PinInputProps = {
  label: string
  length?: number
  id?: string
  name?: string
  invalid?: boolean
  disabled?: boolean
  size?: PinInputSize
  variant?: PinInputVariant
  describedby?: string
  autocomplete?: string
  inputmode?: PinInputInputMode
  modelValue?: string
}

type PinInputMountOptions = {
  attrs?: Record<string, string>
  attachTo?: HTMLElement
}

const SIZES: readonly PinInputSize[] = ['sm', 'md', 'lg']
const DEFAULT_LABEL = 'PIN'

function mountPinInput(
  props: Partial<PinInputProps> = {},
  mountOptions: PinInputMountOptions = {},
) {
  return mount(ItPinInput, {
    props: { label: DEFAULT_LABEL, ...props },
    ...mountOptions,
  })
}

type PinInputWrapper = ReturnType<typeof mountPinInput>

function getCells(wrapper: PinInputWrapper) {
  return wrapper.findAll('input.it-pin-input-cell')
}

function getCell(wrapper: PinInputWrapper, index: number) {
  const cell = getCells(wrapper)[index]
  if (!cell) {
    throw new Error(`No pin input cell rendered at index ${index}`)
  }
  return cell
}

function getCellValues(wrapper: PinInputWrapper) {
  return getCells(wrapper).map((cell) => (cell.element as HTMLInputElement).value)
}

function getCellLabel(wrapper: PinInputWrapper, index: number) {
  return getCell(wrapper, index).attributes('aria-label')
}

async function focusCell(wrapper: PinInputWrapper, index: number) {
  const cell = getCell(wrapper, index)
  const input = cell.element as HTMLInputElement
  input.focus()
  await nextTick()
  expect(document.activeElement).toBe(input)
  return cell
}

function expectFocused(wrapper: PinInputWrapper, index: number) {
  expect(document.activeElement).toBe(getCell(wrapper, index).element)
}

async function pressKey(cell: DOMWrapper<Element>, key: string) {
  await cell.trigger('keydown', { key })
}

async function dispatchPaste(cell: DOMWrapper<Element>, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  })
  cell.element.dispatchEvent(event)
  await nextTick()
  return event
}

function dispatchKeydown(cell: DOMWrapper<Element>, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  cell.element.dispatchEvent(event)
  return event
}

const LENGTH_CASES: ReadonlyArray<{
  label: string
  props: Partial<PinInputProps>
  count: number
}> = [
  { label: 'omitted', props: {}, count: 6 },
  { label: '4', props: { length: 4 }, count: 4 },
  { label: '3.9', props: { length: 3.9 }, count: 3 },
  { label: '0', props: { length: 0 }, count: 1 },
  { label: 'negative', props: { length: -2 }, count: 1 },
  { label: 'NaN', props: { length: Number.NaN }, count: 6 },
  { label: 'Infinity', props: { length: Number.POSITIVE_INFINITY }, count: 6 },
]

describe('ItPinInput', () => {
  test('renders a root group fieldset and six native text cells by default', () => {
    const wrapper = mountPinInput({ label: 'Verification code' })

    expect(wrapper.element.tagName).toBe('FIELDSET')
    expect(wrapper.classes()).toContain('it-pin-input')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBe('Verification code')

    const cells = getCells(wrapper)
    expect(cells).toHaveLength(6)
    for (const cell of cells) {
      expect(cell.element.tagName).toBe('INPUT')
      expect(cell.attributes('type')).toBe('text')
    }
  })

  test('applies the default it-pin-input-cell and it-input-md classes to every cell', () => {
    const wrapper = mountPinInput()

    for (const cell of getCells(wrapper)) {
      expect(cell.classes()).toContain('it-pin-input-cell')
      expect(cell.classes()).toContain('it-input')
      expect(cell.classes()).toContain('it-input-md')
      expect(cell.classes()).not.toContain('it-input-sm')
      expect(cell.classes()).not.toContain('it-input-lg')
    }
  })

  test('sets maxlength to 1 on every text cell for default and custom lengths', () => {
    const defaultWrapper = mountPinInput()
    const lengthFour = mountPinInput({ length: 4 })

    for (const wrapper of [defaultWrapper, lengthFour]) {
      for (const cell of getCells(wrapper)) {
        expect(cell.attributes('type')).toBe('text')
        expect(cell.attributes('maxlength')).toBe('1')
      }
    }
  })

  test.each(SIZES)('applies the %s size class to every cell', (size) => {
    const wrapper = mountPinInput({ size })

    for (const cell of getCells(wrapper)) {
      expect(cell.classes()).toContain(`it-input-${size}`)
      for (const other of SIZES) {
        if (other !== size) {
          expect(cell.classes(), `size ${size} vs ${other}`).not.toContain(`it-input-${other}`)
        }
      }
    }
  })

  test('the primary variant adds it-input-primary to every cell and it is absent by default', () => {
    const byDefault = mountPinInput()
    const explicitDefault = mountPinInput({ variant: 'default' })
    const primary = mountPinInput({ variant: 'primary' })

    for (const cell of getCells(byDefault)) {
      expect(cell.classes()).not.toContain('it-input-primary')
    }
    for (const cell of getCells(explicitDefault)) {
      expect(cell.classes()).not.toContain('it-input-primary')
    }
    for (const cell of getCells(primary)) {
      expect(cell.classes()).toContain('it-input-primary')
    }
  })

  test('invalid adds it-input-invalid and aria-invalid to every cell, absent otherwise', () => {
    const valid = mountPinInput()
    const explicitValid = mountPinInput({ invalid: false })
    const invalid = mountPinInput({ invalid: true })

    for (const wrapper of [valid, explicitValid]) {
      for (const cell of getCells(wrapper)) {
        expect(cell.classes()).not.toContain('it-input-invalid')
        expect(cell.attributes('aria-invalid')).toBeUndefined()
      }
    }
    for (const cell of getCells(invalid)) {
      expect(cell.classes()).toContain('it-input-invalid')
      expect(cell.attributes('aria-invalid')).toBe('true')
    }
  })

  test('disabled sets the disabled attribute on every cell only when true', () => {
    const enabled = mountPinInput()
    const explicitEnabled = mountPinInput({ disabled: false })
    const disabled = mountPinInput({ disabled: true })

    for (const wrapper of [enabled, explicitEnabled]) {
      for (const cell of getCells(wrapper)) {
        expect(cell.attributes('disabled')).toBeUndefined()
      }
    }
    for (const cell of getCells(disabled)) {
      expect(cell.attributes('disabled')).toBeDefined()
    }
  })

  test('inputmode defaults to numeric and text is applied to every cell when set', () => {
    const numeric = mountPinInput()
    const explicitNumeric = mountPinInput({ inputmode: 'numeric' })
    const text = mountPinInput({ inputmode: 'text' })

    for (const wrapper of [numeric, explicitNumeric]) {
      for (const cell of getCells(wrapper)) {
        expect(cell.attributes('inputmode')).toBe('numeric')
      }
    }
    for (const cell of getCells(text)) {
      expect(cell.attributes('inputmode')).toBe('text')
    }
  })

  test('labels every cell as Character n of the length', () => {
    const defaultWrapper = mountPinInput()
    const lengthFour = mountPinInput({ length: 4 })

    expect(getCells(defaultWrapper).map((_, index) => getCellLabel(defaultWrapper, index))).toEqual(
      [
        'Character 1 of 6',
        'Character 2 of 6',
        'Character 3 of 6',
        'Character 4 of 6',
        'Character 5 of 6',
        'Character 6 of 6',
      ],
    )
    expect(getCells(lengthFour).map((_, index) => getCellLabel(lengthFour, index))).toEqual([
      'Character 1 of 4',
      'Character 2 of 4',
      'Character 3 of 4',
      'Character 4 of 4',
    ])
  })

  test('describedby maps to aria-describedby on every cell when provided and is omitted otherwise', () => {
    const withDescribedBy = mountPinInput({ describedby: 'pin-help' })
    const without = mountPinInput()

    for (const cell of getCells(withDescribedBy)) {
      expect(cell.attributes('aria-describedby')).toBe('pin-help')
    }
    for (const cell of getCells(without)) {
      expect(cell.attributes('aria-describedby')).toBeUndefined()
    }
  })

  test('autocomplete is applied to the first cell and off on the rest', () => {
    const byDefault = mountPinInput()
    const custom = mountPinInput({ autocomplete: 'email' })

    expect(getCell(byDefault, 0).attributes('autocomplete')).toBe('one-time-code')
    expect(getCell(custom, 0).attributes('autocomplete')).toBe('email')

    for (const wrapper of [byDefault, custom]) {
      const cells = getCells(wrapper)
      for (let index = 1; index < cells.length; index += 1) {
        expect(getCell(wrapper, index).attributes('autocomplete')).toBe('off')
      }
    }
  })

  test('applies id to the first cell only and generates an id when omitted', () => {
    const withId = mountPinInput({ id: 'pin-code' })

    expect(getCell(withId, 0).attributes('id')).toBe('pin-code')
    for (let index = 1; index < getCells(withId).length; index += 1) {
      expect(getCell(withId, index).attributes('id')).toBeUndefined()
    }

    const generated = mountPinInput()
    expect(getCell(generated, 0).attributes('id')).toBeTruthy()
    for (let index = 1; index < getCells(generated).length; index += 1) {
      expect(getCell(generated, index).attributes('id')).toBeUndefined()
    }
  })

  test('renders modelValue characters in the cells and updates with setProps', async () => {
    const wrapper = mountPinInput({ modelValue: '12' })

    expect(getCellValues(wrapper)).toEqual(['1', '2', '', '', '', ''])

    await wrapper.setProps({ modelValue: '987' })

    expect(getCellValues(wrapper)).toEqual(['9', '8', '7', '', '', ''])
  })

  test.each(LENGTH_CASES)(
    'normalizes length $label to $count cells with matching labels',
    ({ props, count }) => {
      const wrapper = mountPinInput(props)
      const cells = getCells(wrapper)

      expect(cells).toHaveLength(count)
      for (let index = 0; index < count; index += 1) {
        expect(getCellLabel(wrapper, index)).toBe(`Character ${index + 1} of ${count}`)
      }
    },
  )

  test('updating length with setProps re-renders cells with updated labels', async () => {
    const wrapper = mountPinInput({ length: 4 })

    expect(getCells(wrapper)).toHaveLength(4)
    expect(getCellLabel(wrapper, 3)).toBe('Character 4 of 4')

    await wrapper.setProps({ length: 2 })

    expect(getCells(wrapper)).toHaveLength(2)
    expect(getCells(wrapper).map((_, index) => getCellLabel(wrapper, index))).toEqual([
      'Character 1 of 2',
      'Character 2 of 2',
    ])

    await wrapper.setProps({ length: 3 })

    expect(getCells(wrapper)).toHaveLength(3)
    expect(getCells(wrapper).map((_, index) => getCellLabel(wrapper, index))).toEqual([
      'Character 1 of 3',
      'Character 2 of 3',
      'Character 3 of 3',
    ])
  })

  test('setting the first cell emits update:modelValue with the character', async () => {
    const wrapper = mountPinInput()

    await getCell(wrapper, 0).setValue('1')

    expect(wrapper.emitted('update:modelValue')).toEqual([['1']])
  })

  test('multi-character input distributes characters from the edited position', async () => {
    const wrapper = mountPinInput({ length: 4, modelValue: '1' })

    await getCell(wrapper, 1).setValue('234')

    expect(wrapper.emitted('update:modelValue')).toEqual([['1234']])
  })

  test('typing into a cell beyond the compact length appends at the first free position', async () => {
    const wrapper = mountPinInput({ length: 4 })

    await getCell(wrapper, 2).setValue('5')

    expect(wrapper.emitted('update:modelValue')).toEqual([['5']])

    await wrapper.setProps({ modelValue: '5' })
    expect(getCellValues(wrapper)).toEqual(['5', '', '', ''])
  })

  test('typing beyond the compact length with an existing model appends after the model', async () => {
    const wrapper = mountPinInput({ length: 4, modelValue: '1' })

    await getCell(wrapper, 3).setValue('2')

    expect(wrapper.emitted('update:modelValue')).toEqual([['12']])
  })

  test('typing beyond the compact length moves focus to the next free cell', async () => {
    const wrapper = mountPinInput({ length: 4 }, { attachTo: document.body })

    await focusCell(wrapper, 2)
    await getCell(wrapper, 2).setValue('5')
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toEqual([['5']])
    expectFocused(wrapper, 1)

    wrapper.unmount()
  })

  test('pasting beyond the compact length appends the pasted characters and moves focus forward', async () => {
    const wrapper = mountPinInput(
      { length: 4, modelValue: '1' },
      { attachTo: document.body },
    )

    const event = await dispatchPaste(getCell(wrapper, 3), '2')

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['12']])
    expectFocused(wrapper, 2)

    wrapper.unmount()
  })

  test('setting a cell replaces its existing character', async () => {
    const wrapper = mountPinInput({ length: 3, modelValue: '123' })

    await getCell(wrapper, 1).setValue('9')

    expect(wrapper.emitted('update:modelValue')).toEqual([['193']])
  })

  test('setting a cell to empty clears that character', async () => {
    const wrapper = mountPinInput({ length: 3, modelValue: '123' })

    await getCell(wrapper, 1).setValue('')

    expect(wrapper.emitted('update:modelValue')).toEqual([['13']])
  })

  test('strips whitespace before distribution and does not crash on invalid input', async () => {
    const wrapper = mountPinInput({ length: 4 })

    await getCell(wrapper, 0).setValue('12 34')

    expect(wrapper.emitted('update:modelValue')).toEqual([['1234']])

    await getCell(wrapper, 0).setValue('   ')
  })

  test('ArrowLeft and ArrowRight move focus to the previous and next cells', async () => {
    const wrapper = mountPinInput({ modelValue: '123456' }, { attachTo: document.body })

    await focusCell(wrapper, 1)
    await pressKey(getCell(wrapper, 1), 'ArrowLeft')
    expectFocused(wrapper, 0)

    await pressKey(getCell(wrapper, 0), 'ArrowRight')
    expectFocused(wrapper, 1)

    wrapper.unmount()
  })

  test('Home and End move focus to the first and last cells', async () => {
    const wrapper = mountPinInput({ modelValue: '123456' }, { attachTo: document.body })

    await focusCell(wrapper, 2)
    await pressKey(getCell(wrapper, 2), 'Home')
    expectFocused(wrapper, 0)

    await pressKey(getCell(wrapper, 0), 'End')
    expectFocused(wrapper, 5)

    wrapper.unmount()
  })

  test('Backspace on a filled cell clears it, emits the shorter value and moves focus back', async () => {
    const wrapper = mountPinInput(
      { length: 3, modelValue: '123' },
      { attachTo: document.body },
    )

    await focusCell(wrapper, 1)
    await pressKey(getCell(wrapper, 1), 'Backspace')

    expect(wrapper.emitted('update:modelValue')).toEqual([['13']])
    expectFocused(wrapper, 0)

    wrapper.unmount()
  })

  test('Backspace on the first filled cell clears it and keeps focus on the first cell', async () => {
    const wrapper = mountPinInput(
      { length: 3, modelValue: '123' },
      { attachTo: document.body },
    )

    await focusCell(wrapper, 0)
    await pressKey(getCell(wrapper, 0), 'Backspace')

    expect(wrapper.emitted('update:modelValue')).toEqual([['23']])
    expectFocused(wrapper, 0)

    wrapper.unmount()
  })

  test('Backspace on an empty non-first cell clears the previous cell and moves focus there', async () => {
    const wrapper = mountPinInput(
      { length: 4, modelValue: '123' },
      { attachTo: document.body },
    )

    await focusCell(wrapper, 3)
    await pressKey(getCell(wrapper, 3), 'Backspace')

    expect(wrapper.emitted('update:modelValue')).toEqual([['12']])
    expectFocused(wrapper, 2)

    wrapper.unmount()
  })

  test('Delete clears the current cell without moving focus', async () => {
    const wrapper = mountPinInput(
      { length: 3, modelValue: '123' },
      { attachTo: document.body },
    )

    await focusCell(wrapper, 1)
    await pressKey(getCell(wrapper, 1), 'Delete')

    expect(wrapper.emitted('update:modelValue')).toEqual([['13']])
    expectFocused(wrapper, 1)

    wrapper.unmount()
  })

  test('paste prevents default, distributes characters across cells and emits update:modelValue', async () => {
    const wrapper = mountPinInput({ length: 6 })

    const event = await dispatchPaste(getCell(wrapper, 0), '123456')

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['123456']])

    await wrapper.setProps({ modelValue: '123456' })
    expect(getCellValues(wrapper)).toEqual(['1', '2', '3', '4', '5', '6'])
  })

  test('renders one hidden input with the name and full model value when name is set', () => {
    const wrapper = mountPinInput({ name: 'pin', modelValue: '123456' })
    const hidden = wrapper.get('input[type="hidden"]')

    expect(wrapper.findAll('input[type="hidden"]')).toHaveLength(1)
    expect(hidden.attributes('name')).toBe('pin')
    expect((hidden.element as HTMLInputElement).value).toBe('123456')
  })

  test('omits hidden inputs when name is not provided', () => {
    const wrapper = mountPinInput({ modelValue: '123456' })

    expect(wrapper.findAll('input[type="hidden"]')).toHaveLength(0)
  })

  test('hidden input is disabled only when disabled is true', () => {
    const enabled = mountPinInput({ name: 'pin', modelValue: '123' })
    const disabled = mountPinInput({ name: 'pin', modelValue: '123', disabled: true })

    expect(enabled.get('input[type="hidden"]').attributes('disabled')).toBeUndefined()
    expect(disabled.get('input[type="hidden"]').attributes('disabled')).toBeDefined()
  })

  test('emits nothing on mount and no update:modelValue on prop changes alone', async () => {
    const wrapper = mountPinInput({ modelValue: '12' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      modelValue: '987',
      label: 'New label',
      length: 4,
      invalid: true,
      disabled: true,
      size: 'lg',
      variant: 'primary',
      describedby: 'help',
      inputmode: 'text',
      autocomplete: 'email',
      id: 'pin',
      name: 'pin',
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ modelValue: '', invalid: false, disabled: false })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('passes normal attributes such as an extra class through to the root fieldset', () => {
    const wrapper = mountPinInput({}, { attrs: { class: 'custom-pin-input' } })

    expect(wrapper.element.tagName).toBe('FIELDSET')
    expect(wrapper.classes()).toContain('it-pin-input')
    expect(wrapper.classes()).toContain('custom-pin-input')
  })

  test('a disabled pin input ignores input, paste, focus and keydown events', async () => {
    const wrapper = mountPinInput(
      { length: 4, disabled: true, modelValue: '12' },
      { attachTo: document.body },
    )
    try {
      const cell = getCell(wrapper, 1)
      const input = cell.element as HTMLInputElement
      const selectSpy = vi.spyOn(input, 'select')
      const focusSpies = getCells(wrapper).map((cellWrapper) =>
        vi.spyOn(cellWrapper.element as HTMLElement, 'focus'),
      )

      input.value = '3'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      const pasteEvent = new Event('paste', { bubbles: true, cancelable: true })
      Object.defineProperty(pasteEvent, 'clipboardData', {
        value: { getData: () => '34' },
      })
      input.dispatchEvent(pasteEvent)
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Backspace', 'Delete']) {
        input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
      }
      input.dispatchEvent(new Event('focus'))
      await nextTick()

      expect(selectSpy).not.toHaveBeenCalled()
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      for (const spy of focusSpies) {
        expect(spy).not.toHaveBeenCalled()
      }
    } finally {
      wrapper.unmount()
    }
  })

  test('focusing a cell selects its content', async () => {
    const wrapper = mountPinInput(
      { length: 4, modelValue: '1234' },
      { attachTo: document.body },
    )
    try {
      const input = getCell(wrapper, 1).element as HTMLInputElement
      const selectSpy = vi.spyOn(input, 'select')

      input.focus()
      await nextTick()

      expect(selectSpy).toHaveBeenCalled()
    } finally {
      wrapper.unmount()
    }
  })

  test('paste without clipboard data prevents default, emits nothing and does not throw', async () => {
    const wrapper = mountPinInput({ length: 4 })
    const cell = getCell(wrapper, 0)
    const clipboardValues: Array<null | undefined> = [undefined, null]

    for (const value of clipboardValues) {
      const event = new Event('paste', { bubbles: true, cancelable: true })
      if (value !== undefined) {
        Object.defineProperty(event, 'clipboardData', { value })
      }
      expect(() => cell.element.dispatchEvent(event)).not.toThrow()
      await nextTick()
      expect(event.defaultPrevented).toBe(true)
    }

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('pasting a value with whitespace strips it and fills the cells', async () => {
    const wrapper = mountPinInput({ length: 4 })

    const event = await dispatchPaste(getCell(wrapper, 0), '12 34')

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['1234']])
    await wrapper.setProps({ modelValue: '1234' })
    expect(getCellValues(wrapper)).toEqual(['1', '2', '3', '4'])
  })

  test('setting a cell to its existing character emits nothing', async () => {
    const wrapper = mountPinInput({ length: 3, modelValue: '123' })
    const cell = getCell(wrapper, 1)
    const input = cell.element as HTMLInputElement
    input.value = '2'

    await cell.trigger('input')

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('multi-character input longer than the remaining cells is truncated', async () => {
    const lengthThree = mountPinInput({ length: 3 })
    await getCell(lengthThree, 0).setValue('12345')
    expect(lengthThree.emitted('update:modelValue')).toEqual([['123']])

    const lengthFour = mountPinInput({ length: 4, modelValue: '1' })
    await getCell(lengthFour, 3).setValue('23456')
    expect(lengthFour.emitted('update:modelValue')).toEqual([['1234']])
  })

  test('pasting beyond the compact length with an empty model appends at the first cell and moves focus forward', async () => {
    const wrapper = mountPinInput({ length: 4 }, { attachTo: document.body })
    try {
      const event = await dispatchPaste(getCell(wrapper, 2), '5')

      expect(event.defaultPrevented).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['5']])
      expectFocused(wrapper, 1)
    } finally {
      wrapper.unmount()
    }
  })

  test('focus movement stays within the first and last cells', async () => {
    const wrapper = mountPinInput(
      { length: 4, modelValue: '1234' },
      { attachTo: document.body },
    )
    try {
      await focusCell(wrapper, 0)
      await pressKey(getCell(wrapper, 0), 'ArrowLeft')
      expectFocused(wrapper, 0)

      await focusCell(wrapper, 3)
      await pressKey(getCell(wrapper, 3), 'ArrowRight')
      expectFocused(wrapper, 3)

      for (const start of [0, 1, 2, 3]) {
        await focusCell(wrapper, start)
        await pressKey(getCell(wrapper, start), 'Home')
        expectFocused(wrapper, 0)
      }

      for (const start of [0, 1, 2, 3]) {
        await focusCell(wrapper, start)
        await pressKey(getCell(wrapper, start), 'End')
        expectFocused(wrapper, 3)
      }
    } finally {
      wrapper.unmount()
    }
  })

  test('Backspace on an empty first cell does nothing and keeps focus on the first cell', async () => {
    const wrapper = mountPinInput({ length: 3 }, { attachTo: document.body })
    try {
      await focusCell(wrapper, 0)
      await pressKey(getCell(wrapper, 0), 'Backspace')

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expectFocused(wrapper, 0)
    } finally {
      wrapper.unmount()
    }
  })

  test('keyboard navigation and editing keys prevent default with real cancelable events', async () => {
    const wrapper = mountPinInput(
      { length: 4, modelValue: '1234' },
      { attachTo: document.body },
    )
    try {
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Backspace', 'Delete']) {
        await focusCell(wrapper, 1)
        const event = dispatchKeydown(getCell(wrapper, 1), key)
        expect(event.defaultPrevented, `${key} should be handled`).toBe(true)
        await nextTick()
      }
    } finally {
      wrapper.unmount()
    }
  })

  test('other keys do not trigger unintended deletion', async () => {
    const wrapper = mountPinInput(
      { length: 3, modelValue: '123' },
      { attachTo: document.body },
    )
    try {
      await focusCell(wrapper, 1)
      for (const key of ['a', 'b']) {
        dispatchKeydown(getCell(wrapper, 1), key)
        await nextTick()
      }

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(getCellValues(wrapper)).toEqual(['1', '2', '3'])
      expectFocused(wrapper, 1)
    } finally {
      wrapper.unmount()
    }
  })

  test('whitespace-only input on an empty model emits nothing', async () => {
    const wrapper = mountPinInput({ length: 4 })

    await getCell(wrapper, 0).setValue('   ')

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('paste reads the text MIME type from clipboard data', async () => {
    const wrapper = mountPinInput({ length: 4 })
    const getData = vi.fn((format: string) => (format === 'text' ? '12' : ''))
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: { getData },
    })

    getCell(wrapper, 0).element.dispatchEvent(event)
    await nextTick()

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['12']])
    expect(getData).toHaveBeenCalledWith('text')
  })
})
