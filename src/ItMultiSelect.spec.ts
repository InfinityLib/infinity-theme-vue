import { mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import ItMultiSelect from './ItMultiSelect.vue'

type MultiSelectSize = 'sm' | 'md' | 'lg'
type MultiSelectVariant = 'default' | 'primary'
type MultiSelectTagVariant = 'accent' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'

type MultiSelectProps = {
  options: string[]
  id?: string
  name?: string
  label?: string
  placeholder?: string
  emptyText?: string
  invalid?: boolean
  disabled?: boolean
  size?: MultiSelectSize
  variant?: MultiSelectVariant
  tagVariant?: MultiSelectTagVariant
  describedby?: string
  modelValue?: string[]
  min?: number
  max?: number
}

type MultiSelectMountOptions = {
  attrs?: Record<string, string>
  attachTo?: HTMLElement
}

const DEFAULT_OPTIONS = ['Vue', 'CSS', 'HTML']
const SIZES: readonly MultiSelectSize[] = ['sm', 'md', 'lg']
const TAG_VARIANTS: readonly MultiSelectTagVariant[] = [
  'accent',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
]

function mountMultiSelect(
  props: Partial<MultiSelectProps> = {},
  mountOptions: MultiSelectMountOptions = {},
) {
  return mount(ItMultiSelect, {
    props: { options: [...DEFAULT_OPTIONS], ...props },
    ...mountOptions,
  })
}

type MultiSelectWrapper = ReturnType<typeof mountMultiSelect>

function getBox(wrapper: MultiSelectWrapper) {
  return wrapper.get('div.it-multiselect-box')
}

function getTrigger(wrapper: MultiSelectWrapper) {
  return wrapper.get('button.it-multiselect-toggle')
}

function getTriggerAttribute(wrapper: MultiSelectWrapper, name: string) {
  return getTrigger(wrapper).attributes(name)
}

function getListbox(wrapper: MultiSelectWrapper) {
  return wrapper.get('ul.it-multiselect-list')
}

function getTags(wrapper: MultiSelectWrapper) {
  return wrapper.findAll('li.it-multiselect-tag')
}

function getRemoveButtons(wrapper: MultiSelectWrapper) {
  return wrapper.findAll('button.it-multiselect-remove')
}

function getOptions(wrapper: MultiSelectWrapper) {
  return wrapper.findAll('li.it-multiselect-option')
}

async function openList(wrapper: MultiSelectWrapper) {
  await getTrigger(wrapper).trigger('click')
}

function mountMultiSelectWithVModel(
  props: Partial<MultiSelectProps> = {},
  mountOptions: { attachTo?: HTMLElement } = {},
) {
  const { modelValue, ...rest } = props
  const model = ref<string[]>(modelValue ? [...modelValue] : [])
  const Host = defineComponent({
    setup() {
      return () =>
        h(ItMultiSelect, {
          options: [...DEFAULT_OPTIONS],
          ...rest,
          modelValue: model.value,
          'onUpdate:modelValue': (value: string[]) => {
            model.value = value
          },
        })
    },
  })
  const wrapper = mount(Host, mountOptions)
  return { wrapper, model }
}

type OptionWrapper = {
  attributes(name: string): string | undefined
  classes(): string[]
}

function expectOptionDisabledState(option: OptionWrapper, disabled: boolean) {
  expect(option.attributes('aria-disabled')).toBe(disabled ? 'true' : undefined)
  expect(option.classes().includes('it-multiselect-option-disabled')).toBe(disabled)
}

function expectActiveOption(wrapper: MultiSelectWrapper, expectedIndex: number) {
  const options = getOptions(wrapper)

  options.forEach((option, index) => {
    const isActive = index === expectedIndex
    expect(option.classes().includes('it-multiselect-option-active')).toBe(isActive)
    expect(option.classes().includes('it-listbox-option-active')).toBe(isActive)
  })

  const active = options[expectedIndex]
  if (!active) {
    throw new Error(`No option rendered at index ${expectedIndex}`)
  }
  const id = active.attributes('id')
  expect(id).toBeTruthy()
  expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBe(id)
}

function expectNoActiveOption(wrapper: MultiSelectWrapper) {
  expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
  for (const option of getOptions(wrapper)) {
    expect(option.classes()).not.toContain('it-multiselect-option-active')
    expect(option.classes()).not.toContain('it-listbox-option-active')
  }
}

function dispatchKeydown(element: Element, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  })
  element.dispatchEvent(event)
  return event
}

function dispatchClick(element: Element) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true })
  element.dispatchEvent(event)
  return event
}

describe('ItMultiSelect', () => {
  test('renders a root div with it-multiselect and no open or disabled class by default', () => {
    const wrapper = mountMultiSelect()

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-multiselect')
    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(wrapper.classes()).not.toContain('it-multiselect-disabled')
  })

  test('renders the box with default it-input classes and no modifiers', () => {
    const wrapper = mountMultiSelect()
    const box = getBox(wrapper)

    expect(box.element.tagName).toBe('DIV')
    expect(box.classes()).toContain('it-multiselect-box')
    expect(box.classes()).toContain('it-input')
    expect(box.classes()).toContain('it-input-md')
    expect(box.classes()).not.toContain('it-input-sm')
    expect(box.classes()).not.toContain('it-input-lg')
    expect(box.classes()).not.toContain('it-input-primary')
    expect(box.classes()).not.toContain('it-input-invalid')
  })

  test.each(SIZES)('applies the %s size class to the box and no other size class', (size) => {
    const wrapper = mountMultiSelect({ size })
    const box = getBox(wrapper)

    expect(box.classes()).toContain(`it-input-${size}`)
    for (const other of SIZES) {
      if (other !== size) {
        expect(box.classes(), `size ${size} vs ${other}`).not.toContain(`it-input-${other}`)
      }
    }
  })

  test('the primary variant adds it-input-primary and it is absent by default', () => {
    const byDefault = mountMultiSelect()
    const primary = mountMultiSelect({ variant: 'primary' })

    expect(getBox(byDefault).classes()).not.toContain('it-input-primary')
    expect(getBox(primary).classes()).toContain('it-input-primary')
  })

  test('invalid adds it-input-invalid to the box and aria-invalid to the trigger, absent otherwise', () => {
    const valid = mountMultiSelect()
    const invalid = mountMultiSelect({ invalid: true })

    expect(getBox(valid).classes()).not.toContain('it-input-invalid')
    expect(getTriggerAttribute(valid, 'aria-invalid')).toBeUndefined()
    expect(getBox(invalid).classes()).toContain('it-input-invalid')
    expect(getTriggerAttribute(invalid, 'aria-invalid')).toBe('true')
  })

  test('updating size, variant and invalid with setProps updates the box classes', async () => {
    const wrapper = mountMultiSelect()

    expect(getBox(wrapper).classes()).toContain('it-input-md')

    await wrapper.setProps({ size: 'lg', variant: 'primary', invalid: true })
    let box = getBox(wrapper)
    expect(box.classes()).toContain('it-input-lg')
    expect(box.classes()).not.toContain('it-input-md')
    expect(box.classes()).toContain('it-input-primary')
    expect(box.classes()).toContain('it-input-invalid')
    expect(getTriggerAttribute(wrapper, 'aria-invalid')).toBe('true')

    await wrapper.setProps({ size: 'sm', variant: 'default', invalid: false })
    box = getBox(wrapper)
    expect(box.classes()).toContain('it-input-sm')
    expect(box.classes()).not.toContain('it-input-lg')
    expect(box.classes()).not.toContain('it-input-primary')
    expect(box.classes()).not.toContain('it-input-invalid')
    expect(getTriggerAttribute(wrapper, 'aria-invalid')).toBeUndefined()
  })

  test('renders a type=button combobox trigger wired to the listbox', () => {
    const wrapper = mountMultiSelect()
    const trigger = getTrigger(wrapper)
    const listboxId = getListbox(wrapper).attributes('id')

    expect(trigger.element.tagName).toBe('BUTTON')
    expect(trigger.attributes('type')).toBe('button')
    expect(trigger.classes()).toContain('it-multiselect-toggle')
    expect(trigger.attributes('role')).toBe('combobox')
    expect(trigger.attributes('aria-haspopup')).toBe('listbox')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(listboxId).toBeTruthy()
    expect(trigger.attributes('aria-controls')).toBe(listboxId)
  })

  test('renders a hidden multiselectable listbox with the expected classes and id', () => {
    const wrapper = mountMultiSelect()
    const listbox = getListbox(wrapper)

    expect(listbox.element.tagName).toBe('UL')
    expect(listbox.attributes('role')).toBe('listbox')
    expect(listbox.attributes('aria-multiselectable')).toBe('true')
    expect(listbox.classes()).toContain('it-listbox')
    expect(listbox.classes()).toContain('it-multiselect-list')
    expect(listbox.attributes('id')).toBeTruthy()
    expect(listbox.attributes('id')).toBe(getTriggerAttribute(wrapper, 'aria-controls'))
    expect(listbox.attributes('hidden')).toBeDefined()
  })

  test('id maps to the trigger button id', () => {
    const wrapper = mountMultiSelect({ id: 'framework-select' })

    expect(getTriggerAttribute(wrapper, 'id')).toBe('framework-select')
  })

  test('label maps to trigger aria-label with placeholder and Options fallbacks', () => {
    const labeled = mountMultiSelect({ label: 'Frameworks', placeholder: 'Pick frameworks' })
    const placeholderOnly = mountMultiSelect({ placeholder: 'Pick frameworks' })
    const emptyLabelWithPlaceholder = mountMultiSelect({
      label: '',
      placeholder: 'Pick frameworks',
    })
    const omitted = mountMultiSelect()
    const empty = mountMultiSelect({ label: '' })
    const emptyPlaceholder = mountMultiSelect({ placeholder: '' })

    expect(getTriggerAttribute(labeled, 'aria-label')).toBe('Frameworks')
    expect(getTriggerAttribute(placeholderOnly, 'aria-label')).toBe('Pick frameworks')
    expect(getTriggerAttribute(emptyLabelWithPlaceholder, 'aria-label')).toBe('Pick frameworks')
    expect(getTriggerAttribute(omitted, 'aria-label')).toBe('Options')
    expect(getTriggerAttribute(empty, 'aria-label')).toBe('Options')
    expect(getTriggerAttribute(emptyPlaceholder, 'aria-label')).toBe('Options')
  })

  test('renders an SR-only summary and maps describedby plus the summary id to aria-describedby', () => {
    const withDescribedBy = mountMultiSelect({
      describedby: 'framework-help',
      modelValue: ['Vue', 'CSS'],
    })
    const without = mountMultiSelect()

    const summaryWith = withDescribedBy.get('.it-sr-only')
    const summaryId = summaryWith.attributes('id')
    expect(summaryId).toBeTruthy()
    expect(summaryWith.text()).toBe('2 selected: Vue, CSS')
    expect(getTriggerAttribute(withDescribedBy, 'aria-describedby')).toBe(
      `framework-help ${summaryId}`,
    )

    const summaryWithout = without.get('.it-sr-only')
    const summaryIdWithout = summaryWithout.attributes('id')
    expect(summaryIdWithout).toBeTruthy()
    expect(summaryWithout.text()).toBe('No options selected')
    expect(getTriggerAttribute(without, 'aria-describedby')).toBe(summaryIdWithout)
  })

  test('SR-only summary and aria-describedby update with modelValue', async () => {
    const wrapper = mountMultiSelect({ modelValue: [] })
    const summary = () => wrapper.get('.it-sr-only')
    const summaryId = summary().attributes('id')
    expect(summaryId).toBeTruthy()
    expect(summary().text()).toBe('No options selected')
    expect(getTriggerAttribute(wrapper, 'aria-describedby')).toBe(summaryId)

    await wrapper.setProps({ modelValue: ['Vue', 'CSS'] })
    expect(summary().text()).toBe('2 selected: Vue, CSS')
    expect(getTriggerAttribute(wrapper, 'aria-describedby')).toBe(summaryId)

    await wrapper.setProps({ modelValue: ['HTML'] })
    expect(summary().text()).toBe('1 selected: HTML')

    await wrapper.setProps({ modelValue: [] })
    expect(summary().text()).toBe('No options selected')
  })

  test('renders one tag and remove button per selected value in order without a placeholder', () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS'],
      placeholder: 'Pick frameworks',
    })
    const tags = getTags(wrapper)
    const removes = getRemoveButtons(wrapper)

    expect(tags).toHaveLength(2)
    for (const tag of tags) {
      expect(tag.element.tagName).toBe('LI')
    }
    expect(tags[0].text()).toContain('Vue')
    expect(tags[1].text()).toContain('CSS')

    expect(removes).toHaveLength(2)
    for (const remove of removes) {
      expect(remove.attributes('type')).toBe('button')
      expect(remove.classes()).toContain('it-multiselect-remove')
      expect(remove.attributes('disabled')).toBeUndefined()
    }
    expect(removes[0].attributes('aria-label')).toBe('Remove Vue')
    expect(removes[1].attributes('aria-label')).toBe('Remove CSS')
    expect(wrapper.find('.it-multiselect-placeholder').exists()).toBe(false)
  })

  test('renders the placeholder when modelValue is omitted or empty with no tags or remove buttons', () => {
    const omitted = mountMultiSelect({ placeholder: 'Pick frameworks' })
    const empty = mountMultiSelect({ modelValue: [], placeholder: 'Pick frameworks' })

    for (const wrapper of [omitted, empty]) {
      const placeholders = wrapper.findAll('span.it-multiselect-placeholder')
      expect(placeholders).toHaveLength(1)
      expect(placeholders[0].text()).toBe('Pick frameworks')
      expect(getTags(wrapper)).toHaveLength(0)
      expect(getRemoveButtons(wrapper)).toHaveLength(0)
    }
  })

  test('disables every remove button when disabled with selected values', () => {
    const wrapper = mountMultiSelect({ modelValue: ['Vue', 'CSS'], disabled: true })
    const removes = getRemoveButtons(wrapper)

    expect(removes).toHaveLength(2)
    for (const remove of removes) {
      expect(remove.attributes('disabled')).toBeDefined()
    }
  })

  test('updating modelValue with setProps updates tags and placeholder', async () => {
    const wrapper = mountMultiSelect({ placeholder: 'Pick frameworks' })

    expect(wrapper.get('.it-multiselect-placeholder').text()).toBe('Pick frameworks')

    await wrapper.setProps({ modelValue: ['Vue', 'CSS'] })
    const tags = getTags(wrapper)
    expect(tags).toHaveLength(2)
    expect(tags[0].text()).toContain('Vue')
    expect(tags[1].text()).toContain('CSS')
    expect(getRemoveButtons(wrapper).map((button) => button.attributes('aria-label'))).toEqual([
      'Remove Vue',
      'Remove CSS',
    ])
    expect(wrapper.find('.it-multiselect-placeholder').exists()).toBe(false)

    await wrapper.setProps({ modelValue: [] })
    expect(getTags(wrapper)).toHaveLength(0)
    expect(getRemoveButtons(wrapper)).toHaveLength(0)
    const placeholders = wrapper.findAll('span.it-multiselect-placeholder')
    expect(placeholders).toHaveLength(1)
    expect(placeholders[0].text()).toBe('Pick frameworks')
  })

  test('renders one option per option in order with decorative marks', () => {
    const options = ['Vue', 'CSS', 'HTML']
    const wrapper = mountMultiSelect({ options })
    const rendered = getOptions(wrapper)

    expect(rendered).toHaveLength(options.length)
    rendered.forEach((option, index) => {
      expect(option.element.tagName).toBe('LI')
      expect(option.attributes('role')).toBe('option')
      expect(option.classes()).toContain('it-listbox-option')
      expect(option.classes()).toContain('it-multiselect-option')
      expect(option.text()).toContain(options[index])

      const mark = option.get('span.it-multiselect-mark')
      expect(mark.attributes('aria-hidden')).toBe('true')
    })
  })

  test('marks options in modelValue as aria-selected true and others false', () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS'],
    })

    expect(getOptions(wrapper).map((option) => option.attributes('aria-selected'))).toEqual([
      'true',
      'true',
      'false',
    ])
  })

  test('clicking the trigger opens the list and clicking it again closes it', async () => {
    const wrapper = mountMultiSelect()

    await openList(wrapper)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()

    await openList(wrapper)
    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('pressing Escape while open closes the list', async () => {
    const wrapper = mountMultiSelect()

    await openList(wrapper)
    await getTrigger(wrapper).trigger('keydown', { key: 'Escape' })

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('blurring the trigger closes the list', async () => {
    const wrapper = mountMultiSelect()

    await openList(wrapper)
    await getTrigger(wrapper).trigger('blur')

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('clicking an unselected option emits a new array adding it and keeps the list open', async () => {
    const selected = ['Vue']
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: selected,
    })

    await openList(wrapper)
    await getOptions(wrapper)[1].trigger('click')

    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]).toEqual([['Vue', 'CSS']])
    expect(emitted?.[0]?.[0]).not.toBe(selected)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
  })

  test('clicking a selected option emits a new array without it and preserves order', async () => {
    const selected = ['Vue', 'CSS', 'HTML']
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: selected,
    })

    await openList(wrapper)
    await getOptions(wrapper)[0].trigger('click')

    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]).toEqual([['CSS', 'HTML']])
    expect(emitted?.[0]?.[0]).not.toBe(selected)
    expect(wrapper.classes()).toContain('it-multiselect-open')
  })

  test('adding an option appends it while preserving the existing selection order', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['CSS', 'Vue'],
    })

    await openList(wrapper)
    await getOptions(wrapper)[2].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS', 'Vue', 'HTML']])
  })

  test('clicking a remove button emits without that value and does not open the list', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS'],
      placeholder: 'Pick frameworks',
    })

    await getRemoveButtons(wrapper)[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS']])
    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('removing a tag focuses the next remove button, or the last remaining when removing the last', async () => {
    const { wrapper } = mountMultiSelectWithVModel(
      {
        options: ['Vue', 'CSS', 'HTML'],
        modelValue: ['Vue', 'CSS', 'HTML'],
      },
      { attachTo: document.body },
    )

    try {
      const removes = wrapper.findAll('button.it-multiselect-remove')
      const firstRemove = removes[0].element as HTMLButtonElement
      firstRemove.focus()
      await removes[0].trigger('click')
      await nextTick()

      const afterFirst = wrapper.findAll('button.it-multiselect-remove')
      expect(afterFirst).toHaveLength(2)
      expect(afterFirst[0].attributes('aria-label')).toBe('Remove CSS')
      expect(document.activeElement).toBe(afterFirst[0].element)

      const secondRemove = afterFirst[1].element as HTMLButtonElement
      secondRemove.focus()
      await afterFirst[1].trigger('click')
      await nextTick()

      const afterLast = wrapper.findAll('button.it-multiselect-remove')
      expect(afterLast).toHaveLength(1)
      expect(afterLast[0].attributes('aria-label')).toBe('Remove CSS')
      expect(document.activeElement).toBe(afterLast[0].element)
    } finally {
      wrapper.unmount()
    }
  })

  test('removing the last selected tag focuses the trigger button', async () => {
    const { wrapper } = mountMultiSelectWithVModel(
      {
        options: ['Vue'],
        modelValue: ['Vue'],
      },
      { attachTo: document.body },
    )

    try {
      const remove = wrapper.get('button.it-multiselect-remove')
      const removeButton = remove.element as HTMLButtonElement
      removeButton.focus()
      await remove.trigger('click')
      await nextTick()

      expect(wrapper.findAll('button.it-multiselect-remove')).toHaveLength(0)
      expect(document.activeElement).toBe(wrapper.get('button.it-multiselect-toggle').element)
    } finally {
      wrapper.unmount()
    }
  })

  test('removing a tag down to min focuses the trigger button when remove buttons become disabled', async () => {
    const { wrapper } = mountMultiSelectWithVModel(
      {
        options: ['Vue', 'CSS'],
        modelValue: ['Vue', 'CSS'],
        min: 1,
      },
      { attachTo: document.body },
    )

    try {
      const remove = wrapper.get('button.it-multiselect-remove')
      const removeButton = remove.element as HTMLButtonElement
      removeButton.focus()
      await remove.trigger('click')
      await nextTick()

      const remaining = wrapper.findAll('button.it-multiselect-remove')
      expect(remaining).toHaveLength(1)
      expect(remaining[0].attributes('disabled')).toBeDefined()
      expect(document.activeElement).toBe(wrapper.get('button.it-multiselect-toggle').element)
    } finally {
      wrapper.unmount()
    }
  })

  test('opening with no options and emptyText shows the empty listbox message', async () => {
    const wrapper = mountMultiSelect({ options: [], emptyText: 'No options' })

    await openList(wrapper)

    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
    const empty = wrapper.get('li.it-listbox-empty')
    expect(empty.text()).toBe('No options')
    expect(empty.attributes('role')).toBe('presentation')
    expect(getOptions(wrapper)).toHaveLength(0)
  })

  test('opening with no options and no emptyText keeps the listbox hidden and collapsed', async () => {
    const wrapper = mountMultiSelect({ options: [] })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()

    await openList(wrapper)

    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
  })

  test('omits aria-activedescendant whenever the list is not visible', async () => {
    const wrapper = mountMultiSelect()
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeTruthy()

    await getTrigger(wrapper).trigger('keydown', { key: 'Escape' })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeTruthy()
    await getTrigger(wrapper).trigger('keydown', { key: 'Tab' })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
  })

  test('ArrowDown when closed opens the list with the first option active', async () => {
    const wrapper = mountMultiSelect()

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })

    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 0)
  })

  test('ArrowDown, ArrowUp, Home and End move the active option and ArrowUp wraps', async () => {
    const wrapper = mountMultiSelect()

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 0)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 2)

    await getTrigger(wrapper).trigger('keydown', { key: 'Home' })
    expectActiveOption(wrapper, 0)

    await getTrigger(wrapper).trigger('keydown', { key: 'End' })
    expectActiveOption(wrapper, 2)
  })

  test('Enter while open toggles the active option and keeps the list open', async () => {
    const wrapper = mountMultiSelect({ options: ['Vue', 'CSS'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await getTrigger(wrapper).trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
  })

  test('Space while open toggles the active option and keeps the list open', async () => {
    const wrapper = mountMultiSelect({ options: ['Vue', 'CSS'], modelValue: ['Vue'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await getTrigger(wrapper).trigger('keydown', { key: ' ' })

    expect(wrapper.emitted('update:modelValue')?.[0]?.[0]).toEqual([])
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
  })

  test.each([
    { label: 'Enter', key: 'Enter' },
    { label: 'Space', key: ' ' },
  ])('$label when closed opens the list with the first option active', async ({ key }) => {
    const wrapper = mountMultiSelect()

    await getTrigger(wrapper).trigger('keydown', { key })

    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 0)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('Tab while open closes the list', async () => {
    const wrapper = mountMultiSelect()

    await openList(wrapper)
    await getTrigger(wrapper).trigger('keydown', { key: 'Tab' })

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
  })

  test('disabled disables the trigger and marks the root as disabled', () => {
    const enabled = mountMultiSelect()
    const disabled = mountMultiSelect({ disabled: true })

    expect(getTrigger(enabled).attributes('disabled')).toBeUndefined()
    expect(enabled.classes()).not.toContain('it-multiselect-disabled')
    expect(getTrigger(disabled).attributes('disabled')).toBeDefined()
    expect(disabled.classes()).toContain('it-multiselect-disabled')
  })

  test('disabled ignores focus, keydown and click on the trigger', async () => {
    const wrapper = mountMultiSelect({ disabled: true }, { attachTo: document.body })

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      const initialActive = document.activeElement

      triggerElement.dispatchEvent(new FocusEvent('focus'))
      await nextTick()
      expect(document.activeElement).toBe(initialActive)

      const arrowDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
      const enter = dispatchKeydown(triggerElement, { key: 'Enter' })
      dispatchClick(triggerElement)
      await nextTick()

      expect(arrowDown.defaultPrevented).toBe(false)
      expect(enter.defaultPrevented).toBe(false)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).toBe(initialActive)
    } finally {
      wrapper.unmount()
    }
  })

  test('disabled ignores option and remove clicks without emitting', async () => {
    const wrapper = mountMultiSelect(
      {
        options: ['Vue', 'CSS'],
        modelValue: ['Vue'],
        disabled: true,
      },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      const initialActive = document.activeElement
      const remove = getRemoveButtons(wrapper)[0]
      expect(remove.attributes('disabled')).toBeDefined()

      dispatchClick(getOptions(wrapper)[0].element)
      dispatchClick(getOptions(wrapper)[1].element)
      dispatchClick(remove.element)
      await nextTick()

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).not.toBe(remove.element)
      expect(document.activeElement).toBe(initialActive)
    } finally {
      wrapper.unmount()
    }
  })

  test('min truncates finite values and clamps negative values to zero', () => {
    const truncated = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      min: 2.9,
    })
    const truncatedOptions = getOptions(truncated)
    expectOptionDisabledState(truncatedOptions[0], true)
    expectOptionDisabledState(truncatedOptions[1], true)
    expectOptionDisabledState(truncatedOptions[2], false)
    getRemoveButtons(truncated).forEach((button) => {
      expect(button.attributes('disabled')).toBeDefined()
    })

    const clamped = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      min: -2.9,
    })
    getOptions(clamped).forEach((option) => expectOptionDisabledState(option, false))
    getRemoveButtons(clamped).forEach((button) => {
      expect(button.attributes('disabled')).toBeUndefined()
    })
  })

  test.each([
    { label: 'NaN', min: Number.NaN },
    { label: 'Infinity', min: Number.POSITIVE_INFINITY },
  ])('non-finite min $label falls back to zero', ({ min }) => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS'],
      modelValue: ['Vue'],
      min,
    })
    const options = getOptions(wrapper)
    expectOptionDisabledState(options[0], false)
    expectOptionDisabledState(options[1], false)
    expect(getRemoveButtons(wrapper)[0].attributes('disabled')).toBeUndefined()
  })

  test('max truncates finite values and clamps negative values and zero to zero', () => {
    const truncated = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      max: 2.9,
    })
    const truncatedOptions = getOptions(truncated)
    expectOptionDisabledState(truncatedOptions[0], false)
    expectOptionDisabledState(truncatedOptions[1], false)
    expectOptionDisabledState(truncatedOptions[2], true)

    const clamped = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: [],
      max: -2.9,
    })
    getOptions(clamped).forEach((option) => expectOptionDisabledState(option, true))

    const zero = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: [],
      max: 0,
    })
    getOptions(zero).forEach((option) => expectOptionDisabledState(option, true))
  })

  test('max omitted, undefined, NaN and Infinity mean no maximum', () => {
    const wrappers = [
      mountMultiSelect({ options: ['Vue', 'CSS', 'Testing'], modelValue: ['Vue', 'CSS'] }),
      mountMultiSelect({
        options: ['Vue', 'CSS', 'Testing'],
        modelValue: ['Vue', 'CSS'],
        max: undefined,
      }),
      mountMultiSelect({
        options: ['Vue', 'CSS', 'Testing'],
        modelValue: ['Vue', 'CSS'],
        max: Number.NaN,
      }),
      mountMultiSelect({
        options: ['Vue', 'CSS', 'Testing'],
        modelValue: ['Vue', 'CSS'],
        max: Number.POSITIVE_INFINITY,
      }),
    ]

    for (const wrapper of wrappers) {
      getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, false))
      getRemoveButtons(wrapper).forEach((button) => {
        expect(button.attributes('disabled')).toBeUndefined()
      })
    }
  })

  test('at max, unselected options are disabled and clicking a disabled option emits nothing', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      max: 2,
    })
    const options = getOptions(wrapper)
    expectOptionDisabledState(options[0], false)
    expectOptionDisabledState(options[1], false)
    expectOptionDisabledState(options[2], true)

    await openList(wrapper)
    dispatchClick(options[2].element)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('keyboard navigation skips disabled options and wraps between enabled options', async () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A'],
      min: 1,
    })
    expectOptionDisabledState(getOptions(wrapper)[0], true)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 2)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(wrapper, 2)

    await getTrigger(wrapper).trigger('keydown', { key: 'Home' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'End' })
    expectActiveOption(wrapper, 2)
  })

  test('at max, keyboard navigation skips disabled options', async () => {
    const wrapper = mountMultiSelect({
      options: ['Testing', 'Vue', 'CSS'],
      modelValue: ['Vue', 'CSS'],
      max: 2,
    })
    expectOptionDisabledState(getOptions(wrapper)[0], true)
    expectOptionDisabledState(getOptions(wrapper)[1], false)
    expectOptionDisabledState(getOptions(wrapper)[2], false)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 2)

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'Home' })
    expectActiveOption(wrapper, 1)

    await getTrigger(wrapper).trigger('keydown', { key: 'End' })
    expectActiveOption(wrapper, 2)
  })

  test.each([
    { label: 'Enter', key: 'Enter' },
    { label: 'Space', key: ' ' },
  ])(
    'at max, $label on an enabled selected active option toggles it off',
    async ({ key }) => {
      const wrapper = mountMultiSelect({
        options: ['Testing', 'Vue', 'CSS'],
        modelValue: ['Vue', 'CSS'],
        max: 2,
      })

      await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
      expectActiveOption(wrapper, 1)
      await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
      expectActiveOption(wrapper, 2)

      await getTrigger(wrapper).trigger('keydown', { key })

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
    },
  )

  test.each([
    { label: 'Enter', key: 'Enter' },
    { label: 'Space', key: ' ' },
  ])('$label emits nothing and activates nothing when every option is disabled', async ({ key }) => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS'],
      modelValue: [],
      max: 0,
    })
    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, true))

    await openList(wrapper)
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
    for (const option of getOptions(wrapper)) {
      expect(option.classes()).not.toContain('it-multiselect-option-active')
      expect(option.classes()).not.toContain('it-listbox-option-active')
    }

    await getTrigger(wrapper).trigger('keydown', { key })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('at max, clicking a selected option still removes it while above min', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      max: 2,
    })

    await openList(wrapper)
    await getOptions(wrapper)[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS']])
  })

  test('with max zero and empty model every option is disabled and clicks emit nothing', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: [],
      max: 0,
    })
    const options = getOptions(wrapper)
    options.forEach((option) => expectOptionDisabledState(option, true))

    await openList(wrapper)
    for (const option of options) {
      dispatchClick(option.element)
    }
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expectNoActiveOption(wrapper)
  })

  test('at min, the selected option and its remove button are disabled while unselected options stay enabled', () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue'],
      min: 1,
    })
    const options = getOptions(wrapper)
    expectOptionDisabledState(options[0], true)
    expectOptionDisabledState(options[1], false)
    expectOptionDisabledState(options[2], false)
    expect(getRemoveButtons(wrapper)[0].attributes('disabled')).toBeDefined()
  })

  test('at min, disabled option and remove button emit nothing while adding an unselected option works', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue'],
      min: 1,
    })

    await openList(wrapper)
    const remove = getRemoveButtons(wrapper)[0]
    expect(remove.attributes('disabled')).toBeDefined()

    dispatchClick(getOptions(wrapper)[0].element)
    dispatchClick(remove.element)
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectNoActiveOption(wrapper)

    await getOptions(wrapper)[2].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue', 'Testing']])
  })

  test('with min one and empty model, unselected options are enabled and clicking adds one', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: [],
      min: 1,
    })
    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, false))

    await openList(wrapper)
    await getOptions(wrapper)[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
  })

  test('above min, selected options and remove buttons are enabled and removal works', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      min: 1,
    })
    const options = getOptions(wrapper)
    expectOptionDisabledState(options[0], false)
    expectOptionDisabledState(options[1], false)
    expectOptionDisabledState(options[2], false)
    const removes = getRemoveButtons(wrapper)
    expect(removes).toHaveLength(2)
    removes.forEach((button) => expect(button.attributes('disabled')).toBeUndefined())

    await removes[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS']])
  })

  test('min and max together disable selected options at min and unselected options at max', async () => {
    const atMin = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue'],
      min: 1,
      max: 2,
    })
    const atMinOptions = getOptions(atMin)
    expectOptionDisabledState(atMinOptions[0], true)
    expectOptionDisabledState(atMinOptions[1], false)
    expectOptionDisabledState(atMinOptions[2], false)
    expect(getRemoveButtons(atMin)[0].attributes('disabled')).toBeDefined()

    await openList(atMin)
    await atMinOptions[1].trigger('click')
    expect(atMin.emitted('update:modelValue')?.[0]).toEqual([['Vue', 'CSS']])

    const atMax = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      min: 1,
      max: 2,
    })
    const atMaxOptions = getOptions(atMax)
    expectOptionDisabledState(atMaxOptions[0], false)
    expectOptionDisabledState(atMaxOptions[1], false)
    expectOptionDisabledState(atMaxOptions[2], true)
    const removes = getRemoveButtons(atMax)
    expect(removes).toHaveLength(2)
    removes.forEach((button) => expect(button.attributes('disabled')).toBeUndefined())
  })

  test('changing min and max with setProps recomputes option and remove button disabled state', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
    })

    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, false))
    getRemoveButtons(wrapper).forEach((button) => {
      expect(button.attributes('disabled')).toBeUndefined()
    })

    await wrapper.setProps({ min: 2 })
    expectOptionDisabledState(getOptions(wrapper)[0], true)
    expectOptionDisabledState(getOptions(wrapper)[1], true)
    expectOptionDisabledState(getOptions(wrapper)[2], false)
    getRemoveButtons(wrapper).forEach((button) => {
      expect(button.attributes('disabled')).toBeDefined()
    })

    await wrapper.setProps({ max: 2 })
    expectOptionDisabledState(getOptions(wrapper)[0], true)
    expectOptionDisabledState(getOptions(wrapper)[1], true)
    expectOptionDisabledState(getOptions(wrapper)[2], true)

    await wrapper.setProps({ min: 0 })
    expectOptionDisabledState(getOptions(wrapper)[0], false)
    expectOptionDisabledState(getOptions(wrapper)[1], false)
    expectOptionDisabledState(getOptions(wrapper)[2], true)
    getRemoveButtons(wrapper).forEach((button) => {
      expect(button.attributes('disabled')).toBeUndefined()
    })

    await wrapper.setProps({ max: 3 })
    expectOptionDisabledState(getOptions(wrapper)[2], false)
  })

  test('active option moves to the first enabled option when a removal makes it disabled', async () => {
    const { wrapper } = mountMultiSelectWithVModel({
      options: ['A', 'B', 'C'],
      modelValue: ['A', 'B'],
      min: 1,
      max: 2,
    })

    try {
      const component = wrapper as unknown as MultiSelectWrapper
      await getTrigger(component).trigger('keydown', { key: 'ArrowDown' })
      expectActiveOption(component, 0)

      await getOptions(component)[1].trigger('click')
      await nextTick()

      expectOptionDisabledState(getOptions(component)[0], true)
      expectOptionDisabledState(getOptions(component)[1], false)
      expectOptionDisabledState(getOptions(component)[2], false)
      expectActiveOption(component, 1)
    } finally {
      wrapper.unmount()
    }
  })

  test('active option clears when a removal leaves no enabled options', async () => {
    const { wrapper } = mountMultiSelectWithVModel({
      options: ['A', 'B'],
      modelValue: ['A', 'B'],
      min: 1,
      max: 1,
    })

    try {
      const component = wrapper as unknown as MultiSelectWrapper
      await getTrigger(component).trigger('keydown', { key: 'ArrowDown' })
      expectActiveOption(component, 0)

      await getOptions(component)[0].trigger('click')
      await nextTick()

      getOptions(component).forEach((option) => expectOptionDisabledState(option, true))
      expect(getTriggerAttribute(component, 'aria-activedescendant')).toBeUndefined()
      getOptions(component).forEach((option) => {
        expect(option.classes()).not.toContain('it-multiselect-option-active')
        expect(option.classes()).not.toContain('it-listbox-option-active')
      })
    } finally {
      wrapper.unmount()
    }
  })

  test('component disabled also marks every option aria-disabled and option-disabled', () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue'],
      disabled: true,
    })
    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, true))
  })

  test('renders one hidden input per selected value with the name when name is set', () => {
    const wrapper = mountMultiSelect({ name: 'frameworks', modelValue: ['Vue', 'CSS'] })
    const hidden = wrapper.findAll('input[type="hidden"]')

    expect(hidden).toHaveLength(2)
    expect(hidden.map((input) => input.attributes('name'))).toEqual(['frameworks', 'frameworks'])
    expect(hidden.map((input) => input.attributes('value'))).toEqual(['Vue', 'CSS'])
  })

  test('omits hidden inputs when name is not provided or there are no selected values', () => {
    const unnamed = mountMultiSelect({ modelValue: ['Vue', 'CSS'] })
    const empty = mountMultiSelect({ name: 'frameworks', modelValue: [] })

    expect(unnamed.findAll('input[type="hidden"]')).toHaveLength(0)
    expect(empty.findAll('input[type="hidden"]')).toHaveLength(0)
  })

  test('disabled adds the disabled attribute to hidden inputs when name is set', () => {
    const disabled = mountMultiSelect({
      name: 'frameworks',
      modelValue: ['Vue', 'CSS'],
      disabled: true,
    })
    const enabled = mountMultiSelect({
      name: 'frameworks',
      modelValue: ['Vue', 'CSS'],
    })
    const disabledHidden = disabled.findAll('input[type="hidden"]')
    const enabledHidden = enabled.findAll('input[type="hidden"]')

    expect(disabledHidden).toHaveLength(2)
    disabledHidden.forEach((input) => expect(input.attributes('disabled')).toBeDefined())
    expect(enabledHidden).toHaveLength(2)
    enabledHidden.forEach((input) => expect(input.attributes('disabled')).toBeUndefined())
  })

  test('default tagVariant applies it-multiselect-tag-accent and no other tag variant class', () => {
    const wrapper = mountMultiSelect()

    expect(wrapper.classes()).toContain('it-multiselect-tag-accent')
    for (const other of TAG_VARIANTS) {
      if (other !== 'accent') {
        expect(wrapper.classes(), `accent vs ${other}`).not.toContain(`it-multiselect-tag-${other}`)
      }
    }
  })

  test.each(TAG_VARIANTS)(
    'tagVariant %s applies only its own tag variant class to the root',
    (tagVariant) => {
      const wrapper = mountMultiSelect({ tagVariant })

      expect(wrapper.classes()).toContain(`it-multiselect-tag-${tagVariant}`)
      for (const other of TAG_VARIANTS) {
        if (other !== tagVariant) {
          expect(wrapper.classes(), `${tagVariant} vs ${other}`).not.toContain(
            `it-multiselect-tag-${other}`,
          )
        }
      }
    },
  )

  test('updating tagVariant with setProps replaces the root tag variant class', async () => {
    const wrapper = mountMultiSelect({ tagVariant: 'success' })

    expect(wrapper.classes()).toContain('it-multiselect-tag-success')

    await wrapper.setProps({ tagVariant: 'danger' })
    expect(wrapper.classes()).toContain('it-multiselect-tag-danger')
    expect(wrapper.classes()).not.toContain('it-multiselect-tag-success')

    await wrapper.setProps({ tagVariant: 'neutral' })
    expect(wrapper.classes()).toContain('it-multiselect-tag-neutral')
    expect(wrapper.classes()).not.toContain('it-multiselect-tag-danger')
  })

  test('selected tags keep the base tag class and tagVariant stays on the root', () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS'],
      tagVariant: 'warning',
    })
    const tags = getTags(wrapper)

    expect(tags).toHaveLength(2)
    expect(wrapper.classes()).toContain('it-multiselect-tag-warning')
    for (const tag of tags) {
      expect(tag.classes()).toContain('it-multiselect-tag')
      expect(tag.classes()).not.toContain('it-multiselect-tag-warning')
    }
  })

  test('tagVariant combines independently with variant, size, invalid, disabled, min, max and selection', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: ['Vue', 'CSS'],
      variant: 'primary',
      size: 'lg',
      invalid: true,
      disabled: true,
      min: 1,
      max: 2,
      tagVariant: 'info',
    })

    expect(wrapper.classes()).toContain('it-multiselect-tag-info')
    for (const other of TAG_VARIANTS) {
      if (other !== 'info') {
        expect(wrapper.classes(), `info vs ${other}`).not.toContain(`it-multiselect-tag-${other}`)
      }
    }
    expect(wrapper.classes()).toContain('it-multiselect-disabled')
    expect(getBox(wrapper).classes()).toContain('it-input-lg')
    expect(getBox(wrapper).classes()).toContain('it-input-primary')
    expect(getBox(wrapper).classes()).toContain('it-input-invalid')
    expect(getTriggerAttribute(wrapper, 'aria-invalid')).toBe('true')
    expect(getTrigger(wrapper).attributes('disabled')).toBeDefined()

    const tags = getTags(wrapper)
    expect(tags).toHaveLength(2)
    for (const tag of tags) {
      expect(tag.classes()).toContain('it-multiselect-tag')
      expect(tag.classes()).not.toContain('it-multiselect-tag-info')
    }
    const options = getOptions(wrapper)
    expectOptionDisabledState(options[0], true)
    expectOptionDisabledState(options[1], true)
    expectOptionDisabledState(options[2], true)

    await wrapper.setProps({ disabled: false, tagVariant: 'danger' })
    expect(wrapper.classes()).toContain('it-multiselect-tag-danger')
    expect(wrapper.classes()).not.toContain('it-multiselect-tag-info')
    expect(wrapper.classes()).not.toContain('it-multiselect-disabled')
    expectOptionDisabledState(getOptions(wrapper)[0], false)
    expectOptionDisabledState(getOptions(wrapper)[1], false)
    expectOptionDisabledState(getOptions(wrapper)[2], true)
    await getRemoveButtons(wrapper)[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS']])
  })

  test('passes normal attributes such as an extra class through to the root div', () => {
    const wrapper = mountMultiSelect({}, { attrs: { class: 'custom-multiselect' } })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-multiselect')
    expect(wrapper.classes()).toContain('custom-multiselect')
  })

  test('emits nothing on mount and no update:modelValue on prop changes alone', async () => {
    const wrapper = mountMultiSelect({ modelValue: ['Vue'] })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      options: ['CSS', 'Vue', 'HTML'],
      modelValue: ['CSS'],
      id: 'framework-select',
      name: 'frameworks',
      label: 'Frameworks',
      placeholder: 'Pick frameworks',
      emptyText: 'No options',
      invalid: true,
      size: 'lg',
      variant: 'primary',
      describedby: 'framework-help',
    })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted()).toEqual({})

    await wrapper.setProps({ modelValue: [], disabled: true })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted()).toEqual({})
  })

  test('type-ahead matches labels case-insensitively and opens a closed list', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Gamma'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'g' })

    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectActiveOption(wrapper, 2)
  })

  test('type-ahead with no matching option leaves no active option and keeps a closed list closed', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'z' })

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expect(getTriggerAttribute(wrapper, 'aria-activedescendant')).toBeUndefined()
    for (const option of getOptions(wrapper)) {
      expect(option.classes()).not.toContain('it-multiselect-option-active')
      expect(option.classes()).not.toContain('it-listbox-option-active')
    }
  })

  test('type-ahead builds a multi-character prefix within 500ms and starts a new search after', async () => {
    vi.useFakeTimers()

    try {
      const wrapper = mountMultiSelect({ options: ['Alpha', 'Alpine', 'Beta', 'Beta Two'] })
      const trigger = getTrigger(wrapper)

      await trigger.trigger('keydown', { key: 'a' })
      expectActiveOption(wrapper, 0)

      await trigger.trigger('keydown', { key: 'l' })
      expectActiveOption(wrapper, 0)

      await trigger.trigger('keydown', { key: 'p' })
      expectActiveOption(wrapper, 0)

      await trigger.trigger('keydown', { key: 'i' })
      expectActiveOption(wrapper, 1)

      vi.advanceTimersByTime(500)

      await trigger.trigger('keydown', { key: 'b' })
      expectActiveOption(wrapper, 2)
    } finally {
      vi.useRealTimers()
    }
  })

  test('repeated same character cycles through matching options', async () => {
    const wrapper = mountMultiSelect({ options: ['CSS', 'C++', 'Go'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'c' })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: 'c' })
    expectActiveOption(wrapper, 1)

    await trigger.trigger('keydown', { key: 'c' })
    expectActiveOption(wrapper, 0)
  })

  test('type-ahead skips disabled options', async () => {
    const disabledMatch = mountMultiSelect({
      options: ['Alpha', 'Beta', 'Gamma'],
      modelValue: ['Alpha'],
      min: 1,
    })
    await getTrigger(disabledMatch).trigger('keydown', { key: 'a' })

    expect(getTriggerAttribute(disabledMatch, 'aria-expanded')).toBe('false')
    expect(getTriggerAttribute(disabledMatch, 'aria-activedescendant')).toBeUndefined()
    for (const option of getOptions(disabledMatch)) {
      expect(option.classes()).not.toContain('it-multiselect-option-active')
      expect(option.classes()).not.toContain('it-listbox-option-active')
    }

    const enabledMatch = mountMultiSelect({
      options: ['Alpha', 'Beta', 'Gamma'],
      modelValue: ['Alpha'],
      min: 1,
    })
    await getTrigger(enabledMatch).trigger('keydown', { key: 'b' })

    expect(enabledMatch.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(enabledMatch, 'aria-expanded')).toBe('true')
    expectActiveOption(enabledMatch, 1)
  })

  test('Backspace on the trigger removes the last selected value, prevents default and keeps focus', async () => {
    const wrapper = mount(ItMultiSelect, {
      props: { options: ['Vue', 'CSS', 'HTML'], modelValue: ['Vue', 'CSS'] },
      attachTo: document.body,
    })

    try {
      const trigger = getTrigger(wrapper)
      const triggerElement = trigger.element as HTMLButtonElement
      triggerElement.focus()

      const event = new KeyboardEvent('keydown', {
        key: 'Backspace',
        bubbles: true,
        cancelable: true,
      })
      triggerElement.dispatchEvent(event)
      await nextTick()

      expect(event.defaultPrevented).toBe(true)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(triggerElement)
    } finally {
      wrapper.unmount()
    }
  })

  test('Backspace removes the last selected value while keeping an open list open', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS'],
    })

    await openList(wrapper)
    await getTrigger(wrapper).trigger('keydown', { key: 'Backspace' })

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
  })

  test('Backspace emits nothing with no selection, at min, or when disabled', async () => {
    const empty = mountMultiSelect({ options: ['Vue', 'CSS'], modelValue: [] })
    const emptyEvent = dispatchKeydown(getTrigger(empty).element, { key: 'Backspace' })
    await nextTick()
    expect(emptyEvent.defaultPrevented).toBe(false)
    expect(empty.emitted('update:modelValue')).toBeUndefined()

    const atMin = mountMultiSelect({ options: ['Vue', 'CSS'], modelValue: ['Vue'], min: 1 })
    const atMinEvent = dispatchKeydown(getTrigger(atMin).element, { key: 'Backspace' })
    await nextTick()
    expect(atMinEvent.defaultPrevented).toBe(false)
    expect(atMin.emitted('update:modelValue')).toBeUndefined()

    const disabled = mountMultiSelect(
      {
        options: ['Vue', 'CSS'],
        modelValue: ['Vue', 'CSS'],
        disabled: true,
      },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(disabled).element as HTMLButtonElement
      const initialActive = document.activeElement
      const disabledEvent = dispatchKeydown(triggerElement, { key: 'Backspace' })
      await nextTick()

      expect(disabledEvent.defaultPrevented).toBe(false)
      expect(disabled.emitted('update:modelValue')).toBeUndefined()
      expect(disabled.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(disabled, 'aria-expanded')).toBe('false')
      expectNoActiveOption(disabled)
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).toBe(initialActive)
    } finally {
      disabled.unmount()
    }
  })

  test.each([
    { label: 'ctrl', modifier: { ctrlKey: true } },
    { label: 'meta', modifier: { metaKey: true } },
    { label: 'alt', modifier: { altKey: true } },
  ])('Backspace with $label modifier is ignored', async ({ modifier }) => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS'],
      modelValue: ['Vue', 'CSS'],
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'Backspace', ...modifier })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('option slot renders custom content with option, index, selected, disabled and active props', async () => {
    const slotPropsByIndex = new Map<
      number,
      { option: string; index: number; selected: boolean; disabled: boolean; active: boolean }
    >()
    const wrapper = mount(ItMultiSelect, {
      props: { options: ['Alpha', 'Beta', 'Gamma'], modelValue: ['Alpha'], min: 1 },
      slots: {
        option: (slotProps: {
          option: string
          index: number
          selected: boolean
          disabled: boolean
          active: boolean
        }) => {
          slotPropsByIndex.set(slotProps.index, { ...slotProps })
          return h('span', { class: 'custom-option' }, `slot:${slotProps.option}`)
        },
      },
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    const options = getOptions(wrapper)
    expect(options).toHaveLength(3)
    options.forEach((option, index) => {
      expect(option.get('.custom-option').text()).toBe(
        `slot:${['Alpha', 'Beta', 'Gamma'][index]}`,
      )
      expect(option.find('span.it-multiselect-mark').exists()).toBe(true)
    })

    expect(slotPropsByIndex.get(0)).toMatchObject({
      option: 'Alpha',
      index: 0,
      selected: true,
      disabled: true,
      active: false,
    })
    expect(slotPropsByIndex.get(1)).toMatchObject({
      option: 'Beta',
      index: 1,
      selected: false,
      disabled: false,
      active: true,
    })
    expect(slotPropsByIndex.get(2)).toMatchObject({
      option: 'Gamma',
      index: 2,
      selected: false,
      disabled: false,
      active: false,
    })
    expect(typeof slotPropsByIndex.get(0)?.selected).toBe('boolean')
    expect(typeof slotPropsByIndex.get(0)?.disabled).toBe('boolean')
    expect(typeof slotPropsByIndex.get(1)?.active).toBe('boolean')
  })

  test('empty slot renders in the empty listbox item when emptyText is omitted', async () => {
    const wrapper = mount(ItMultiSelect, {
      props: { options: [] },
      slots: {
        empty: () => h('span', { class: 'custom-empty' }, 'Nothing to pick'),
      },
    })

    await openList(wrapper)

    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    const empty = wrapper.get('li.it-listbox-empty')
    expect(empty.find('.custom-empty').text()).toBe('Nothing to pick')
    expect(empty.attributes('role')).toBe('presentation')
    expect(getOptions(wrapper)).toHaveLength(0)
  })

  test('type-ahead buffer timer resets while typing', async () => {
    vi.useFakeTimers()
    let wrapper: MultiSelectWrapper | undefined

    try {
      wrapper = mountMultiSelect({ options: ['Alpha', 'Alpine', 'Beta', 'Pine'] })
      const trigger = getTrigger(wrapper)

      await trigger.trigger('keydown', { key: 'a' })
      expectActiveOption(wrapper, 0)

      vi.advanceTimersByTime(300)
      await trigger.trigger('keydown', { key: 'l' })
      expectActiveOption(wrapper, 0)

      vi.advanceTimersByTime(300)
      await trigger.trigger('keydown', { key: 'p' })
      expectActiveOption(wrapper, 0)
    } finally {
      wrapper?.unmount()
      vi.useRealTimers()
    }
  })

  test('single-character type-ahead cycles from a non-first active matching option', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Alpine', 'Beta'] })
    const trigger = getTrigger(wrapper)

    await openList(wrapper)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 1)
  })

  test('keyboard navigation and type-ahead do nothing when every option is disabled', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha'], max: 0 })
    const trigger = getTrigger(wrapper)

    await openList(wrapper)
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')

    for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End', 'a']) {
      await trigger.trigger('keydown', { key })
      expectNoActiveOption(wrapper)
    }

    await trigger.trigger('keydown', { key: 'Enter' })
    await trigger.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expectNoActiveOption(wrapper)
  })

  test.each([
    { label: 'ctrl', modifier: { ctrlKey: true } },
    { label: 'meta', modifier: { metaKey: true } },
    { label: 'alt', modifier: { altKey: true } },
  ])('printable key with $label modifier does not start type-ahead', async ({ modifier }) => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'a', ...modifier })

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expectNoActiveOption(wrapper)
  })

  test.each([
    { label: 'ctrl', modifier: { ctrlKey: true } },
    { label: 'meta', modifier: { metaKey: true } },
    { label: 'alt', modifier: { altKey: true } },
  ])('printable key with $label modifier resets the type-ahead buffer', async ({ modifier }) => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Alpine', 'Beta'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: 'z', ...modifier })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: 'b' })
    expectActiveOption(wrapper, 2)
  })

  test('navigation keys reset the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Lima'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await trigger.trigger('keydown', { key: 'l' })
    expectActiveOption(wrapper, 2)
  })

  test('closing with Escape resets the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Gamma'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)
    await trigger.trigger('keydown', { key: 'Escape' })
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')

    await trigger.trigger('keydown', { key: 'b' })
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectActiveOption(wrapper, 1)
  })

  test('blurring resets the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Gamma'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)
    await trigger.trigger('blur')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')

    await trigger.trigger('keydown', { key: 'b' })
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectActiveOption(wrapper, 1)
  })

  test('toggling an option with Enter resets the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Gamma'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Alpha']])

    await trigger.trigger('keydown', { key: 'b' })
    expectActiveOption(wrapper, 1)
  })

  test('closing and reopening with the trigger resets the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta', 'Gamma'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)

    await openList(wrapper)
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    await openList(wrapper)
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')

    await trigger.trigger('keydown', { key: 'b' })
    expectActiveOption(wrapper, 1)
  })

  test('Backspace removes only the last of three selected values', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'HTML'],
      modelValue: ['Vue', 'CSS', 'HTML'],
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'Backspace' })

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue', 'CSS']])
  })

  test('Backspace at min emits nothing and does not prevent default', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS'],
      modelValue: ['Vue'],
      min: 1,
    })

    const event = dispatchKeydown(getTrigger(wrapper).element, { key: 'Backspace' })
    await nextTick()

    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('Backspace when disabled emits nothing and does not prevent default', async () => {
    const wrapper = mountMultiSelect(
      {
        options: ['Vue', 'CSS'],
        modelValue: ['Vue', 'CSS'],
        disabled: true,
      },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      const initialActive = document.activeElement
      const event = dispatchKeydown(triggerElement, { key: 'Backspace' })
      await nextTick()

      expect(event.defaultPrevented).toBe(false)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).toBe(initialActive)
    } finally {
      wrapper.unmount()
    }
  })

  test('clicking the box area focuses the trigger and opens or keeps the list open', async () => {
    const wrapper = mountMultiSelect(
      { placeholder: 'Pick frameworks' },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      const placeholder = wrapper.get('span.it-multiselect-placeholder').element

      dispatchClick(placeholder)
      await nextTick()

      expect(document.activeElement).toBe(triggerElement)
      expect(wrapper.classes()).toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
      expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()

      dispatchClick(getBox(wrapper).element)
      await nextTick()

      expect(document.activeElement).toBe(triggerElement)
      expect(wrapper.classes()).toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    } finally {
      wrapper.unmount()
    }
  })

  test('clicking the box while disabled does nothing and does not focus the trigger', async () => {
    const wrapper = mountMultiSelect(
      { disabled: true, placeholder: 'Pick frameworks' },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      const initialActive = document.activeElement

      dispatchClick(wrapper.get('span.it-multiselect-placeholder').element)
      dispatchClick(getBox(wrapper).element)
      await nextTick()

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).toBe(initialActive)
    } finally {
      wrapper.unmount()
    }
  })

  test('clicking a remove button does not trigger the box focus or open behavior', async () => {
    const wrapper = mountMultiSelect(
      { options: ['Vue', 'CSS'], modelValue: ['Vue', 'CSS'] },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement

      await getRemoveButtons(wrapper)[0].trigger('click')
      await nextTick()

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['CSS']])
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(document.activeElement).not.toBe(triggerElement)
      expect(document.activeElement).toBe(getRemoveButtons(wrapper)[0].element)
    } finally {
      wrapper.unmount()
    }
  })

  test('handled navigation, selection and Escape keys prevent default', async () => {
    const wrapper = mountMultiSelect()
    const triggerElement = getTrigger(wrapper).element

    const arrowDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
    await nextTick()
    expect(arrowDown.defaultPrevented).toBe(true)
    expectActiveOption(wrapper, 0)

    const arrowUp = dispatchKeydown(triggerElement, { key: 'ArrowUp' })
    await nextTick()
    expect(arrowUp.defaultPrevented).toBe(true)
    expectActiveOption(wrapper, 2)

    const home = dispatchKeydown(triggerElement, { key: 'Home' })
    await nextTick()
    expect(home.defaultPrevented).toBe(true)
    expectActiveOption(wrapper, 0)

    const end = dispatchKeydown(triggerElement, { key: 'End' })
    await nextTick()
    expect(end.defaultPrevented).toBe(true)
    expectActiveOption(wrapper, 2)

    const enter = dispatchKeydown(triggerElement, { key: 'Enter' })
    await nextTick()
    expect(enter.defaultPrevented).toBe(true)
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['HTML']])

    const space = dispatchKeydown(triggerElement, { key: ' ' })
    await nextTick()
    expect(space.defaultPrevented).toBe(true)

    const escape = dispatchKeydown(triggerElement, { key: 'Escape' })
    await nextTick()
    expect(escape.defaultPrevented).toBe(true)
    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
  })

  test.each([
    { label: 'Enter', key: 'Enter' },
    { label: 'Space', key: ' ' },
  ])('$label when closed opens the list and prevents default', async ({ key }) => {
    const wrapper = mountMultiSelect()

    const event = dispatchKeydown(getTrigger(wrapper).element, { key })
    await nextTick()

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectActiveOption(wrapper, 0)
  })

  test('Escape when closed and Tab are not prevented', async () => {
    const closedWrapper = mountMultiSelect()
    const escape = dispatchKeydown(getTrigger(closedWrapper).element, { key: 'Escape' })
    await nextTick()
    expect(escape.defaultPrevented).toBe(false)
    expect(closedWrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(closedWrapper, 'aria-expanded')).toBe('false')

    const openWrapper = mountMultiSelect()
    await openList(openWrapper)
    const tab = dispatchKeydown(getTrigger(openWrapper).element, { key: 'Tab' })
    await nextTick()
    expect(tab.defaultPrevented).toBe(false)
    expect(openWrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(openWrapper, 'aria-expanded')).toBe('false')
  })

  test('ArrowUp while closed opens with the last enabled option active and prevents default', async () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A', 'B'],
      max: 2,
    })
    expectOptionDisabledState(getOptions(wrapper)[2], true)

    const event = dispatchKeydown(getTrigger(wrapper).element, { key: 'ArrowUp' })
    await nextTick()

    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expectActiveOption(wrapper, 1)
  })

  test('trigger click leaves no active option and ArrowDown/ArrowUp select first/last enabled', async () => {
    const openedByDown = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A'],
      min: 1,
    })
    await openList(openedByDown)
    expectNoActiveOption(openedByDown)
    await getTrigger(openedByDown).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(openedByDown, 1)

    const openedByUp = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A'],
      min: 1,
    })
    await openList(openedByUp)
    expectNoActiveOption(openedByUp)
    await getTrigger(openedByUp).trigger('keydown', { key: 'ArrowUp' })
    expectActiveOption(openedByUp, 2)
  })

  test('Home and End while closed do nothing', async () => {
    const wrapper = mountMultiSelect()

    for (const key of ['Home', 'End']) {
      await getTrigger(wrapper).trigger('keydown', { key })
      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test.each([
    { label: 'Enter', key: 'Enter' },
    { label: 'Space', key: ' ' },
  ])('$label while open with no active option emits nothing', async ({ key }) => {
    const wrapper = mountMultiSelect({ options: ['Vue', 'CSS'] })

    await openList(wrapper)
    expectNoActiveOption(wrapper)

    await getTrigger(wrapper).trigger('keydown', { key })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectNoActiveOption(wrapper)
  })

  test('ArrowDown and ArrowUp with no options do not throw and leave no active option', async () => {
    const wrapper = mountMultiSelect({ options: [], emptyText: 'No options' })

    await openList(wrapper)
    for (const key of ['ArrowDown', 'ArrowUp']) {
      await getTrigger(wrapper).trigger('keydown', { key })
      expectNoActiveOption(wrapper)
    }
  })

  test('Tab while closed does nothing and is not prevented', async () => {
    const wrapper = mountMultiSelect()

    const event = dispatchKeydown(getTrigger(wrapper).element, { key: 'Tab' })
    await nextTick()

    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expectNoActiveOption(wrapper)
  })

  test('setting disabled while open closes the list and clears the active option', async () => {
    const wrapper = mountMultiSelect({ options: ['A', 'B', 'C'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expectActiveOption(wrapper, 0)

    await wrapper.setProps({ disabled: true })

    expect(wrapper.classes()).not.toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
    expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
    expectNoActiveOption(wrapper)
  })

  test('changing max while open moves active from a newly disabled option to the first enabled option', async () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A'],
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)
    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await wrapper.setProps({ max: 1 })

    expectOptionDisabledState(getOptions(wrapper)[0], false)
    expectOptionDisabledState(getOptions(wrapper)[1], true)
    expectOptionDisabledState(getOptions(wrapper)[2], true)
    expectActiveOption(wrapper, 0)
  })

  test('changing min while open moves active from a newly disabled option to the first enabled option', async () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A', 'B'],
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await wrapper.setProps({ min: 2 })

    expectOptionDisabledState(getOptions(wrapper)[0], true)
    expectOptionDisabledState(getOptions(wrapper)[1], true)
    expectOptionDisabledState(getOptions(wrapper)[2], false)
    expectActiveOption(wrapper, 2)
  })

  test('changing modelValue while open moves active from a newly disabled option to the first enabled option', async () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: [],
      min: 1,
    })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)
    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await wrapper.setProps({ modelValue: ['B'] })

    expectOptionDisabledState(getOptions(wrapper)[0], false)
    expectOptionDisabledState(getOptions(wrapper)[1], true)
    expectOptionDisabledState(getOptions(wrapper)[2], false)
    expectActiveOption(wrapper, 0)
  })

  test('setting max to zero while open clears the active option', async () => {
    const wrapper = mountMultiSelect({ options: ['A', 'B', 'C'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)

    await wrapper.setProps({ max: 0 })

    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, true))
    expectNoActiveOption(wrapper)
  })

  test('shrinking options while open moves active to the first enabled remaining option', async () => {
    const wrapper = mountMultiSelect({ options: ['A', 'B', 'C'] })

    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)
    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await wrapper.setProps({ options: ['A'] })

    expect(getOptions(wrapper)).toHaveLength(1)
    expectActiveOption(wrapper, 0)
  })

  test('fractional min 1.9 truncates to 1 so selected options above min remain enabled', () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B', 'C'],
      modelValue: ['A', 'B'],
      min: 1.9,
    })
    const options = getOptions(wrapper)

    expectOptionDisabledState(options[0], false)
    expectOptionDisabledState(options[1], false)
    expectOptionDisabledState(options[2], false)
    getRemoveButtons(wrapper).forEach((button) => {
      expect(button.attributes('disabled')).toBeUndefined()
    })
  })

  test('max -3 clamps to 0 and disables every option', () => {
    const wrapper = mountMultiSelect({
      options: ['A', 'B'],
      modelValue: [],
      max: -3,
    })

    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, true))
  })

  test('max of negative Infinity behaves as unlimited', async () => {
    const wrapper = mountMultiSelect({
      options: ['Vue', 'CSS', 'Testing'],
      modelValue: [],
      max: Number.NEGATIVE_INFINITY,
    })
    const options = getOptions(wrapper)
    options.forEach((option) => expectOptionDisabledState(option, false))

    await openList(wrapper)
    await options[0].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Vue']])
  })

  test('Escape and subsequent type-ahead cancellation keep the correct buffer', async () => {
    vi.useFakeTimers()
    let wrapper: MultiSelectWrapper | undefined

    try {
      wrapper = mountMultiSelect({ options: ['Alpha', 'Alpine', 'Beta', 'Palma'] })
      const trigger = getTrigger(wrapper)

      await trigger.trigger('keydown', { key: 'a' })
      expectActiveOption(wrapper, 0)

      await trigger.trigger('keydown', { key: 'Escape' })
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')

      await trigger.trigger('keydown', { key: 'a' })
      expectActiveOption(wrapper, 0)

      vi.advanceTimersByTime(300)
      await trigger.trigger('keydown', { key: 'l' })
      expectActiveOption(wrapper, 0)

      vi.advanceTimersByTime(300)
      await trigger.trigger('keydown', { key: 'p' })
      expectActiveOption(wrapper, 0)
    } finally {
      wrapper?.unmount()
      vi.useRealTimers()
    }
  })

  test('Space toggling an option resets the type-ahead buffer', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta'] })
    const trigger = getTrigger(wrapper)

    await trigger.trigger('keydown', { key: 'a' })
    expectActiveOption(wrapper, 0)

    await trigger.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Alpha']])
    expect(wrapper.classes()).toContain('it-multiselect-open')

    await trigger.trigger('keydown', { key: 'b' })
    expectActiveOption(wrapper, 1)
  })

  test('clicking the box while open preserves the active option and focus', async () => {
    const wrapper = mountMultiSelect(
      { options: ['A', 'B', 'C'] },
      { attachTo: document.body },
    )

    try {
      const triggerElement = getTrigger(wrapper).element as HTMLButtonElement
      await openList(wrapper)
      await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
      expectActiveOption(wrapper, 0)

      dispatchClick(getBox(wrapper).element)
      await nextTick()

      expect(wrapper.classes()).toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
      expectActiveOption(wrapper, 0)
      expect(document.activeElement).toBe(triggerElement)
    } finally {
      wrapper.unmount()
    }
  })

  test('navigation and selection with every option disabled keep no active option', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha'], max: 0 })
    const triggerElement = getTrigger(wrapper).element
    expectOptionDisabledState(getOptions(wrapper)[0], true)

    const firstDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
    await nextTick()
    expect(firstDown.defaultPrevented).toBe(true)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expectNoActiveOption(wrapper)

    const secondDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
    await nextTick()
    expect(secondDown.defaultPrevented).toBe(true)
    expectNoActiveOption(wrapper)

    const arrowUp = dispatchKeydown(triggerElement, { key: 'ArrowUp' })
    await nextTick()
    expect(arrowUp.defaultPrevented).toBe(true)
    expectNoActiveOption(wrapper)

    dispatchKeydown(triggerElement, { key: 'Enter' })
    dispatchKeydown(triggerElement, { key: ' ' })
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expectNoActiveOption(wrapper)
  })

  test('changing options while open keeps an active option that is still enabled', async () => {
    const wrapper = mountMultiSelect({ options: ['A', 'B', 'C'] })

    await openList(wrapper)
    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 0)
    await getTrigger(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expectActiveOption(wrapper, 1)

    await wrapper.setProps({ options: ['A', 'B'] })

    expect(getOptions(wrapper)).toHaveLength(2)
    expectActiveOption(wrapper, 1)
  })

  test('unmounting cancels a pending type-ahead timer', async () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta'] })
    let unmounted = false

    try {
      await getTrigger(wrapper).trigger('keydown', { key: 'a' })
      const callsBeforeUnmount = clearTimeoutSpy.mock.calls.length
      wrapper.unmount()
      unmounted = true

      expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(callsBeforeUnmount)
    } finally {
      if (!unmounted) {
        wrapper.unmount()
      }
      clearTimeoutSpy.mockRestore()
    }
  })

  test('non-printable key names do not trigger type-ahead when the list is closed', async () => {
    const wrapper = mountMultiSelect({ options: ['Home', 'End', 'Alpha'] })
    const triggerElement = getTrigger(wrapper).element

    for (const key of ['Home', 'End', 'Tab']) {
      dispatchKeydown(triggerElement, { key })
      await nextTick()

      expect(wrapper.classes()).not.toContain('it-multiselect-open')
      expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('false')
      expect(getListbox(wrapper).attributes('hidden')).toBeDefined()
      expectNoActiveOption(wrapper)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('arrow keys with multiple disabled options do not activate or select any option', async () => {
    const wrapper = mountMultiSelect({ options: ['Alpha', 'Beta'], max: 0 })
    const triggerElement = getTrigger(wrapper).element

    getOptions(wrapper).forEach((option) => expectOptionDisabledState(option, true))

    const openDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
    await nextTick()
    expect(openDown.defaultPrevented).toBe(true)
    expect(wrapper.classes()).toContain('it-multiselect-open')
    expect(getTriggerAttribute(wrapper, 'aria-expanded')).toBe('true')
    expect(getListbox(wrapper).attributes('hidden')).toBeUndefined()
    expectNoActiveOption(wrapper)

    const secondDown = dispatchKeydown(triggerElement, { key: 'ArrowDown' })
    await nextTick()
    expect(secondDown.defaultPrevented).toBe(true)
    expectNoActiveOption(wrapper)

    const arrowUp = dispatchKeydown(triggerElement, { key: 'ArrowUp' })
    await nextTick()
    expect(arrowUp.defaultPrevented).toBe(true)
    expectNoActiveOption(wrapper)

    dispatchKeydown(triggerElement, { key: 'Enter' })
    dispatchKeydown(triggerElement, { key: ' ' })
    await nextTick()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expectNoActiveOption(wrapper)
  })
})
