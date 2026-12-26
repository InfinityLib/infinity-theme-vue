import { mount } from '@vue/test-utils'
import type { DOMWrapper } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import ItCombobox from './ItCombobox.vue'

type ComboboxProps = {
  options: string[]
  id?: string
  name?: string
  label?: string
  placeholder?: string
  emptyText?: string
  invalid?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'primary'
  describedby?: string
  modelValue?: string
}

const OPTIONS = ['Apple', 'Banana', 'Cherry', 'Apricot', 'Grape']

function mountCombobox(props: ComboboxProps) {
  return mount(ItCombobox, { props })
}

function mountComboboxWithVModel(
  modelValue: string | undefined,
  props: Omit<ComboboxProps, 'modelValue'> = { options: OPTIONS },
) {
  const model = ref<string | undefined>(modelValue)
  const Host = defineComponent({
    setup() {
      return () =>
        h(ItCombobox, {
          ...props,
          modelValue: model.value,
          'onUpdate:modelValue': (value: string | undefined) => {
            model.value = value
          },
        })
    },
  })
  const wrapper = mount(Host)
  return { wrapper, model }
}

type ComboboxWrapper = ReturnType<typeof mountCombobox>
type ComboboxQueryable = Pick<ComboboxWrapper, 'find' | 'findAll'>

function getInput(wrapper: ComboboxQueryable) {
  return wrapper.find('input.it-combobox-input')
}

function getListbox(wrapper: ComboboxQueryable) {
  return wrapper.find('ul[role="listbox"]')
}

function getOptions(wrapper: ComboboxQueryable) {
  return wrapper.findAll('li.it-combobox-option')
}

function getOptionTexts(wrapper: ComboboxQueryable) {
  return getOptions(wrapper).map((option) => option.text())
}

function dispatchKeydown(input: DOMWrapper<Element>, key: string) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  input.element.dispatchEvent(event)
  return event
}

function expectActiveOption(wrapper: ComboboxQueryable, value: string) {
  const active = wrapper.findAll('li.it-combobox-option-active')
  expect(active).toHaveLength(1)
  expect(active[0].text()).toBe(value)
  expect(active[0].classes()).toContain('it-listbox-option-active')
  expect(active[0].classes()).toContain('it-combobox-option-active')
  expect(getInput(wrapper).attributes('aria-activedescendant')).toBe(active[0].attributes('id'))
}

describe('ItCombobox', () => {
  test('renders the root div, input and listbox with the default classes', () => {
    const wrapper = mountCombobox({ options: OPTIONS })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-combobox')

    const input = getInput(wrapper)
    expect(input.exists()).toBe(true)
    expect(wrapper.findAll('input')).toHaveLength(1)
    expect(input.attributes('type')).toBe('text')
    expect(input.classes()).toContain('it-combobox-input')
    expect(input.classes()).toContain('it-input')
    expect(input.classes()).toContain('it-input-md')
    expect(input.classes()).not.toContain('it-input-sm')
    expect(input.classes()).not.toContain('it-input-lg')

    const listbox = getListbox(wrapper)
    expect(listbox.exists()).toBe(true)
    expect(listbox.element.tagName).toBe('UL')
    expect(listbox.classes()).toContain('it-listbox')
    expect(listbox.classes()).toContain('it-combobox-list')
    expect(listbox.attributes('hidden')).toBeDefined()
  })

  test('exposes the default combobox aria attributes', () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    expect(input.attributes('role')).toBe('combobox')
    expect(input.attributes('aria-haspopup')).toBe('listbox')
    expect(input.attributes('aria-autocomplete')).toBe('list')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const listboxId = listbox.attributes('id')
    expect(listboxId).toBeTruthy()
    expect(input.attributes('aria-controls')).toBe(listboxId)
  })

  test.each(['sm', 'md', 'lg'] as const)('applies the input size class for %s', (size) => {
    const wrapper = mountCombobox({ options: OPTIONS, size })
    const input = getInput(wrapper)

    expect(input.classes()).toContain(`it-input-${size}`)
  })

  test('the primary variant adds it-input-primary to the input and it is absent by default', () => {
    const byDefault = getInput(mountCombobox({ options: OPTIONS }))
    const explicitDefault = getInput(mountCombobox({ options: OPTIONS, variant: 'default' }))
    const primary = getInput(mountCombobox({ options: OPTIONS, variant: 'primary' }))

    expect(byDefault.classes()).not.toContain('it-input-primary')
    expect(explicitDefault.classes()).not.toContain('it-input-primary')
    expect(primary.classes()).toContain('it-input-primary')
  })

  test('invalid adds it-input-invalid and aria-invalid, absent otherwise', () => {
    const valid = getInput(mountCombobox({ options: OPTIONS }))
    const explicitValid = getInput(mountCombobox({ options: OPTIONS, invalid: false }))
    const invalid = getInput(mountCombobox({ options: OPTIONS, invalid: true }))

    expect(valid.classes()).not.toContain('it-input-invalid')
    expect(valid.attributes('aria-invalid')).toBeUndefined()
    expect(explicitValid.classes()).not.toContain('it-input-invalid')
    expect(explicitValid.attributes('aria-invalid')).toBeUndefined()
    expect(invalid.classes()).toContain('it-input-invalid')
    expect(invalid.attributes('aria-invalid')).toBe('true')
  })

  test('passes id, name and placeholder through to the input', () => {
    const wrapper = mountCombobox({
      options: OPTIONS,
      id: 'fruit-combobox',
      name: 'fruit',
      placeholder: 'Pick a fruit',
    })
    const input = getInput(wrapper)

    expect(input.attributes('id')).toBe('fruit-combobox')
    expect(input.attributes('name')).toBe('fruit')
    expect(input.attributes('placeholder')).toBe('Pick a fruit')
  })

  test('maps a non-empty label to aria-label and omits it otherwise', () => {
    const labelled = getInput(mountCombobox({ options: OPTIONS, label: 'Fruit' }))
    const unlabelled = getInput(mountCombobox({ options: OPTIONS }))
    const emptyLabel = getInput(mountCombobox({ options: OPTIONS, label: '' }))

    expect(labelled.attributes('aria-label')).toBe('Fruit')
    expect(unlabelled.attributes('aria-label')).toBeUndefined()
    expect(emptyLabel.attributes('aria-label')).toBeUndefined()
  })

  test('describedby maps to aria-describedby when provided', () => {
    const withDescribedBy = getInput(mountCombobox({ options: OPTIONS, describedby: 'fruit-hint' }))
    const without = getInput(mountCombobox({ options: OPTIONS }))

    expect(withDescribedBy.attributes('aria-describedby')).toBe('fruit-hint')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test('disabled is applied to the input only when true', () => {
    const enabled = getInput(mountCombobox({ options: OPTIONS }))
    const explicitEnabled = getInput(mountCombobox({ options: OPTIONS, disabled: false }))
    const disabled = getInput(mountCombobox({ options: OPTIONS, disabled: true }))

    expect(enabled.attributes('disabled')).toBeUndefined()
    expect(explicitEnabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('disabled')).toBeDefined()
  })

  test('renders one option per value in order with role, classes and unique ids', () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const rendered = getOptions(wrapper)

    expect(rendered).toHaveLength(OPTIONS.length)
    expect(rendered.map((option) => option.text())).toEqual(OPTIONS)
    expect(rendered.map((option) => option.element.tagName)).toEqual(
      Array.from({ length: OPTIONS.length }, () => 'LI'),
    )
    for (const option of rendered) {
      expect(option.attributes('role')).toBe('option')
      expect(option.classes()).toContain('it-listbox-option')
      expect(option.classes()).toContain('it-combobox-option')
    }

    const ids = rendered.map((option) => option.attributes('id'))
    for (const id of ids) {
      expect(id).toBeTruthy()
    }
    expect(new Set(ids).size).toBe(OPTIONS.length)
  })

  test('marks only the option matching modelValue as aria-selected', () => {
    const wrapper = mountCombobox({ options: OPTIONS, modelValue: 'Banana' })
    const rendered = getOptions(wrapper)

    expect(rendered.map((option) => option.attributes('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
      'false',
      'false',
    ])
  })

  test('marks no option as selected when modelValue does not match an option', () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const rendered = getOptions(wrapper)

    for (const option of rendered) {
      expect(option.attributes('aria-selected')).toBe('false')
    }
  })

  test('focusing the input opens the listbox', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(listbox.attributes('hidden')).toBeUndefined()
  })

  test('focusing with no options and no emptyText keeps the listbox hidden and collapsed', async () => {
    const wrapper = mountCombobox({ options: [] })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(listbox.attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-listbox-empty')).toHaveLength(0)
  })

  test('focusing with no options and emptyText shows the empty listbox and reports expanded', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(listbox.attributes('hidden')).toBeUndefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    const empty = wrapper.findAll('li.it-listbox-empty')
    expect(empty).toHaveLength(1)
    expect(empty[0].text()).toBe('No fruit')
    expect(empty[0].attributes('role')).toBe('presentation')
  })

  test('typing emits update:modelValue, filters case-insensitively and activates the first match', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    await input.setValue('ap')

    expect(wrapper.emitted('update:modelValue')).toEqual([['ap']])
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot', 'Grape'])
    expectActiveOption(wrapper, 'Apple')
  })

  test('shows one presentation empty item when no options match and emptyText is provided', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, emptyText: 'No fruit found' })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.setValue('zzz')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(listbox.attributes('hidden')).toBeUndefined()
    expect(getOptions(wrapper)).toHaveLength(0)

    const empty = wrapper.findAll('li.it-listbox-empty')
    expect(empty).toHaveLength(1)
    expect(empty[0].text()).toBe('No fruit found')
    expect(empty[0].attributes('role')).toBe('presentation')
  })

  test('hides the listbox when no options match and emptyText is omitted', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.setValue('zzz')

    expect(getOptions(wrapper)).toHaveLength(0)
    expect(wrapper.findAll('li.it-listbox-empty')).toHaveLength(0)
    expect(listbox.attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('clicking an option emits its value and closes the listbox', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await getOptions(wrapper)[1].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['Banana']])
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('ArrowDown reopens a closed list with the first option active and navigates with wrapping', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Escape' })
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Apple')

    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Banana')

    await input.trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 'Apple')

    await input.trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 'Grape')
  })

  test('Enter selects the active option and closes the listbox', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Escape' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')

    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['Apple']])
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('Escape closes the open listbox without changing modelValue or emitting', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, modelValue: 'Banana' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')

    await input.trigger('keydown', { key: 'Escape' })

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect((input.element as HTMLInputElement).value).toBe('Banana')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('a disabled input does not open the listbox or emit on focus, click or ArrowDown', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, disabled: true })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(listbox.attributes('hidden')).toBeDefined()

    await input.trigger('click')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(listbox.attributes('hidden')).toBeDefined()

    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(listbox.attributes('hidden')).toBeDefined()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('passes an extra class through to the root div alongside it-combobox', () => {
    const wrapper = mount(ItCombobox, {
      props: { options: OPTIONS },
      attrs: { class: 'custom-combobox' },
    })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-combobox')
    expect(wrapper.classes()).toContain('custom-combobox')
  })

  test('emits nothing on mount and no update:modelValue on prop changes alone', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, modelValue: 'Apple' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ options: ['Banana', 'Cherry'], modelValue: 'Cherry' })
    await wrapper.setProps({ options: OPTIONS, modelValue: 'Grape', size: 'lg', variant: 'primary' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('option slot renders custom content with option, index, selected and active props', async () => {
    const slotPropsByIndex = new Map<
      number,
      { option: string; index: number; selected: boolean; active: boolean }
    >()
    const wrapper = mount(ItCombobox, {
      props: { options: ['Apple', 'Apricot', 'Banana'], modelValue: 'Banana' },
      slots: {
        option: (slotProps: {
          option: string
          index: number
          selected: boolean
          active: boolean
        }) => {
          slotPropsByIndex.set(slotProps.index, { ...slotProps })
          return h('span', { class: 'custom-option' }, `slot:${slotProps.option}`)
        },
      },
    })

    await getInput(wrapper).trigger('focus')

    const options = getOptions(wrapper)
    expect(options).toHaveLength(3)
    expect(options.map((option) => option.get('.custom-option').text())).toEqual([
      'slot:Apple',
      'slot:Apricot',
      'slot:Banana',
    ])
    expect(slotPropsByIndex.get(0)).toMatchObject({
      option: 'Apple',
      index: 0,
      selected: false,
      active: false,
    })
    expect(slotPropsByIndex.get(1)).toMatchObject({
      option: 'Apricot',
      index: 1,
      selected: false,
      active: false,
    })
    expect(slotPropsByIndex.get(2)).toMatchObject({
      option: 'Banana',
      index: 2,
      selected: true,
      active: true,
    })
    expect(typeof slotPropsByIndex.get(0)?.selected).toBe('boolean')
    expect(typeof slotPropsByIndex.get(2)?.active).toBe('boolean')
  })

  test('empty slot renders when no options match even when emptyText is omitted', async () => {
    const wrapper = mount(ItCombobox, {
      props: { options: OPTIONS },
      slots: {
        empty: () => h('span', { class: 'custom-empty' }, 'No matches'),
      },
    })
    const input = getInput(wrapper)

    await input.setValue('zzz')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptions(wrapper)).toHaveLength(0)
    const empty = wrapper.get('li.it-listbox-empty')
    expect(empty.find('.custom-empty').text()).toBe('No matches')
    expect(empty.attributes('role')).toBe('presentation')
  })

  test('Escape after typing restores the pre-edit model value and closes the list', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Banana',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ap')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Ap']])

    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['Ap'], ['Banana']])
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('Escape after typing restores an undefined baseline', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ap')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Ap']])

    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['Ap'], [undefined]])
    expect(input.attributes('aria-expanded')).toBe('false')
  })

  test('Escape after typing restores an empty string baseline', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana'], modelValue: '' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ap')
    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['Ap'], ['']])
    expect(input.attributes('aria-expanded')).toBe('false')
  })

  test('focusing with a free-text model filters options and activates none', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Ap',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('clicking to reopen with a free-text model filters to matching options', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Ap',
    })
    const input = getInput(wrapper)

    await input.trigger('click')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])
  })

  test('focusing with a model value matching an option shows all options with that option active', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Apple',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot', 'Banana'])
    expectActiveOption(wrapper, 'Apple')
  })

  test('blur then ArrowDown on a closed free-text value opens the filtered list with the first match active', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Ap',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])

    await input.trigger('blur')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()

    await input.trigger('keydown', { key: 'ArrowDown' })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])
    expectActiveOption(wrapper, 'Apple')
  })

  test('Escape after editing restores the model value on the input through v-model', async () => {
    const { wrapper, model } = mountComboboxWithVModel('Apple', {
      options: ['Apple', 'Apricot', 'Banana'],
    })
    const input = wrapper.find('input.it-combobox-input')

    await input.trigger('focus')
    await input.setValue('Ap')
    expect(model.value).toBe('Ap')

    await input.trigger('keydown', { key: 'Escape' })

    expect(model.value).toBe('Apple')
    expect((input.element as HTMLInputElement).value).toBe('Apple')
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('ul[role="listbox"]').attributes('hidden')).toBeDefined()
  })

  test('typing a query with leading and trailing whitespace trims it before filtering', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.setValue('  Ba  ')

    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')
  })

  test('typing an empty or whitespace-only query resets the filter and activates the first option', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')

    await input.setValue('')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Apple')

    await input.setValue('Ba')
    await input.setValue('   ')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Apple')
  })

  test('a disabled combobox ignores real input events and all keydown handlers', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, disabled: true })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)
    const nativeInput = input.element as HTMLInputElement

    nativeInput.dispatchEvent(new Event('focus'))
    nativeInput.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    nativeInput.value = 'Ap'
    nativeInput.dispatchEvent(new Event('input', { bubbles: true }))
    const keyEvents = ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].map((key) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      nativeInput.dispatchEvent(event)
      return event
    })
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(listbox.attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    for (const event of keyEvents) {
      expect(event.defaultPrevented, event.key).toBe(false)
    }
  })

  test('clicking the input while open preserves the active option and filter', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')

    await input.trigger('click')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')
  })

  test('prevents default on navigation keys and only on open for Enter and Escape', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    const arrowDownClosed = dispatchKeydown(input, 'ArrowDown')
    expect(arrowDownClosed.defaultPrevented).toBe(true)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('true')

    const arrowUpOpen = dispatchKeydown(input, 'ArrowUp')
    expect(arrowUpOpen.defaultPrevented).toBe(true)
    await nextTick()

    const enterOpen = dispatchKeydown(input, 'Enter')
    expect(enterOpen.defaultPrevented).toBe(true)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('false')

    const enterClosed = dispatchKeydown(input, 'Enter')
    expect(enterClosed.defaultPrevented).toBe(false)

    const escapeClosed = dispatchKeydown(input, 'Escape')
    expect(escapeClosed.defaultPrevented).toBe(false)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    const escapeOpen = dispatchKeydown(input, 'Escape')
    expect(escapeOpen.defaultPrevented).toBe(true)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('false')

    const arrowUpClosed = dispatchKeydown(input, 'ArrowUp')
    expect(arrowUpClosed.defaultPrevented).toBe(true)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('true')
  })

  test('ArrowUp on a closed list opens it with the last option active', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('keydown', { key: 'ArrowUp' })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Cherry')
  })

  test('ArrowUp on a closed free-text value opens the filtered list with the last match active', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Apricot', 'Banana'], modelValue: 'Ap' })
    const input = getInput(wrapper)
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('keydown', { key: 'ArrowUp' })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])
    expectActiveOption(wrapper, 'Apricot')
  })

  test('ArrowDown and ArrowUp on a closed list with no options stay collapsed and active-free', async () => {
    const wrapper = mountCombobox({ options: [] })
    const input = getInput(wrapper)
    const listbox = getListbox(wrapper)

    for (const key of ['ArrowDown', 'ArrowUp']) {
      await input.trigger('keydown', { key })
      expect(input.attributes('aria-expanded')).toBe('false')
      expect(listbox.attributes('hidden')).toBeDefined()
      expect(input.attributes('aria-activedescendant')).toBeUndefined()
      expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
    }
  })

  test('ArrowDown and ArrowUp on an open empty list do nothing', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')

    for (const key of ['ArrowDown', 'ArrowUp']) {
      await input.trigger('keydown', { key })
      expect(input.attributes('aria-expanded')).toBe('true')
      expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
      expect(input.attributes('aria-activedescendant')).toBeUndefined()
      expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
      expect(wrapper.findAll('li.it-listbox-empty')).toHaveLength(1)
    }
  })

  test('ArrowDown from the last option wraps to the first', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Escape' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')

    await input.trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 'Cherry')

    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')
  })

  test('Enter when open with no active option closes the list without emitting', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Ap',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await input.trigger('keydown', { key: 'Enter' })

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('selecting an option resets the filter and active state when reopened', async () => {
    const { wrapper, model } = mountComboboxWithVModel(undefined, {
      options: ['Apple', 'Banana', 'Cherry'],
    })
    const input = wrapper.find('input.it-combobox-input')

    await input.trigger('focus')
    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')

    await getOptions(wrapper)[0].trigger('click')
    expect(model.value).toBe('Banana')
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('click')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Banana')

    await input.trigger('keydown', { key: 'Escape' })
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('focus')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Banana')
  })

  test('setting disabled to true while open closes the list and clears the active option', async () => {
    const wrapper = mountCombobox({ options: OPTIONS, modelValue: 'Apple' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    expectActiveOption(wrapper, 'Apple')

    await wrapper.setProps({ disabled: true })

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('mutating a reactive options array in place clamps the active option while open', async () => {
    const options = ref(['Apple', 'Banana', 'Cherry'])
    const wrapper = mountCombobox({ options: options.value })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Escape' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Cherry')

    options.value.splice(1)
    await nextTick()

    expect(getOptionTexts(wrapper)).toEqual(['Apple'])
    expectActiveOption(wrapper, 'Apple')

    options.value.splice(0)
    await nextTick()

    expect(getOptionTexts(wrapper)).toEqual([])
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('emptying the options while open with emptyText clears the active option', async () => {
    const options = ref(['Apple', 'Banana', 'Cherry'])
    const wrapper = mountCombobox({ options: options.value, emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'Escape' })
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')

    options.value.splice(0)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual([])
    expect(wrapper.findAll('li.it-listbox-empty')).toHaveLength(1)
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
  })

  test('changing options while closed does not open the list or activate an option', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana'] })
    const input = getInput(wrapper)

    await wrapper.setProps({ options: ['Cherry'] })

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Cherry'])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('Escape after typing twice restores the original pre-edit model value', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Banana',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('A')
    await input.setValue('Ap')
    await input.trigger('keydown', { key: 'Escape' })

    const emissions = wrapper.emitted('update:modelValue') ?? []
    expect(emissions[emissions.length - 1]).toEqual(['Banana'])
  })

  test.each([undefined, ''])(
    'focusing an input with an empty model value (%s) opens the list with no active option',
    async (modelValue) => {
      const wrapper = mountCombobox({
        options: ['Apple', 'Banana', 'Cherry'],
        modelValue,
      })
      const input = getInput(wrapper)

      await input.trigger('focus')

      expect(input.attributes('aria-expanded')).toBe('true')
      expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
      expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
      expect(input.attributes('aria-activedescendant')).toBeUndefined()
      expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
    },
  )

  test('blurring a filtered open list closes it and clears the active option', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')

    await input.trigger('blur')

    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('an unhandled key neither prevents default nor changes the open state', async () => {
    const wrapper = mountCombobox({ options: OPTIONS })
    const input = getInput(wrapper)

    const closedEvent = dispatchKeydown(input, 'x')
    expect(closedEvent.defaultPrevented).toBe(false)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')

    const openEvent = dispatchKeydown(input, 'x')
    expect(openEvent.defaultPrevented).toBe(false)
    await nextTick()
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Apple')
  })

  test('firing focus while open preserves the current filter and active option', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')

    await input.trigger('focus')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    expectActiveOption(wrapper, 'Banana')
  })

  test('options added to an open empty list do not activate an option', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)

    await wrapper.setProps({ options: ['Apple'] })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Apple'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('ArrowDown on a closed empty list leaves the added option inactive', async () => {
    const wrapper = mountCombobox({ options: [] })
    const input = getInput(wrapper)

    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await wrapper.setProps({ options: ['Apple'] })

    expect(getOptionTexts(wrapper)).toEqual(['Apple'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('ArrowUp on a closed empty list leaves the added option inactive', async () => {
    const wrapper = mountCombobox({ options: [] })
    const input = getInput(wrapper)

    await input.trigger('keydown', { key: 'ArrowUp' })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await wrapper.setProps({ options: ['Apple'] })

    expect(getOptionTexts(wrapper)).toEqual(['Apple'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('updating options while open keeps a still-valid active option', async () => {
    const wrapper = mountCombobox({ options: ['Apple', 'Banana', 'Cherry'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Banana')

    await wrapper.setProps({ options: ['Apple', 'Banana'] })

    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana'])
    expectActiveOption(wrapper, 'Banana')
    const bananaId = getOptions(wrapper)[1].attributes('id')
    expect(input.attributes('aria-activedescendant')).toBe(bananaId)
  })

  test('selecting Banana with an initial Apple model resets the filter on reopen', async () => {
    const { wrapper, model } = mountComboboxWithVModel('Apple', {
      options: ['Apple', 'Banana', 'Cherry'],
    })
    const input = wrapper.find('input.it-combobox-input')

    await input.trigger('focus')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Apple')

    await input.setValue('Ba')
    expect(getOptionTexts(wrapper)).toEqual(['Banana'])
    await getOptions(wrapper)[0].trigger('click')
    expect(model.value).toBe('Banana')
    expect(input.attributes('aria-expanded')).toBe('false')

    await input.trigger('click')

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Banana', 'Cherry'])
    expectActiveOption(wrapper, 'Banana')
  })

  test('adding a matching option after a no-match query leaves no active option', async () => {
    const wrapper = mountCombobox({ options: ['Apple'] })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.setValue('zz')
    expect(getOptionTexts(wrapper)).toEqual([])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await wrapper.setProps({ options: ['Zzz'] })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Zzz'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('emptying and then repopulating options while open leaves no active option', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Banana'],
      emptyText: 'No fruit',
    })
    const input = getInput(wrapper)

    await input.trigger('focus')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 'Apple')

    await wrapper.setProps({ options: [] })
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(wrapper.findAll('li.it-listbox-empty')).toHaveLength(1)
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)

    await wrapper.setProps({ options: ['Cherry'] })

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Cherry'])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)
  })

  test('ArrowDown on a closed free-text value filters before opening and prevents default', async () => {
    const wrapper = mountCombobox({
      options: ['Apple', 'Apricot', 'Banana'],
      modelValue: 'Ap',
    })
    const input = getInput(wrapper)
    expect(input.attributes('aria-expanded')).toBe('false')

    const event = dispatchKeydown(input, 'ArrowDown')
    expect(event.defaultPrevented).toBe(true)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getOptionTexts(wrapper)).toEqual(['Apple', 'Apricot'])
    expectActiveOption(wrapper, 'Apple')
  })

  test('selecting an option by click keeps focus on the input', async () => {
    const wrapper = mount(ItCombobox, {
      props: { options: ['Apple', 'Banana', 'Cherry'] },
      attachTo: document.body,
    })
    try {
      const input = getInput(wrapper)
      const nativeInput = input.element as HTMLInputElement
      nativeInput.focus()
      await nextTick()
      expect(document.activeElement).toBe(nativeInput)
      expect(input.attributes('aria-expanded')).toBe('true')

      await getOptions(wrapper)[1].trigger('click')
      await nextTick()

      expect(document.activeElement).toBe(nativeInput)
      expect(input.attributes('aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    } finally {
      wrapper.unmount()
    }
  })

  test('ArrowDown after options are added to an open empty list activates the first option', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await wrapper.setProps({ options: ['Apple', 'Banana'] })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const event = dispatchKeydown(input, 'ArrowDown')
    expect(event.defaultPrevented).toBe(true)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Apple')
  })

  test('ArrowUp after options are added to an open empty list activates the last option', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    await wrapper.setProps({ options: ['Apple', 'Banana'] })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const event = dispatchKeydown(input, 'ArrowUp')
    expect(event.defaultPrevented).toBe(true)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Banana')
  })

  test('ArrowDown on an open empty list followed by added options activates the first option', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')

    dispatchKeydown(input, 'ArrowDown')
    await nextTick()
    expect(getOptionTexts(wrapper)).toEqual([])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)

    await wrapper.setProps({ options: ['Apple', 'Banana'] })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const event = dispatchKeydown(input, 'ArrowDown')
    expect(event.defaultPrevented).toBe(true)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Apple')
  })

  test('ArrowUp on an open empty list followed by added options activates the last option', async () => {
    const wrapper = mountCombobox({ options: [], emptyText: 'No fruit' })
    const input = getInput(wrapper)

    await input.trigger('focus')
    expect(input.attributes('aria-expanded')).toBe('true')

    dispatchKeydown(input, 'ArrowUp')
    await nextTick()
    expect(getOptionTexts(wrapper)).toEqual([])
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(wrapper.findAll('li.it-combobox-option-active')).toHaveLength(0)

    await wrapper.setProps({ options: ['Apple', 'Banana'] })
    expect(input.attributes('aria-activedescendant')).toBeUndefined()

    const event = dispatchKeydown(input, 'ArrowUp')
    expect(event.defaultPrevented).toBe(true)
    await nextTick()

    expect(input.attributes('aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 'Banana')
  })
})
