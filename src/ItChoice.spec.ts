import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { describe, expect, test } from 'vitest'

import ItChoice from './ItChoice.vue'

type ChoiceProps = {
  id?: string
  name?: string
  value: string
  label?: string
  disabled?: boolean
  clearable?: boolean
  required?: boolean
  invalid?: boolean
  describedby?: string
  modelValue?: string
}

type ChoiceMountOptions = {
  slots?: { default?: string }
  attrs?: Record<string, string>
  attachTo?: HTMLElement
}

function mountChoice(props: ChoiceProps, options: ChoiceMountOptions = {}) {
  return mount(ItChoice, { props, ...options })
}

const ClearableChoiceHost = defineComponent({
  props: {
    value: { type: String, required: true },
    initialModelValue: { type: String, default: undefined },
  },
  setup(props) {
    const model = ref<string | undefined>(props.initialModelValue)
    return () =>
      h(ItChoice, {
        value: props.value,
        clearable: true,
        modelValue: model.value,
        'onUpdate:modelValue': (value: string | undefined) => {
          model.value = value
        },
      })
  },
})

describe('ItChoice', () => {
  test('renders a root label it-choice with a for attribute pointing at the inner radio input', () => {
    const wrapper = mountChoice({ value: 'pro' })

    expect(wrapper.element.tagName).toBe('LABEL')
    const label = wrapper.get('label.it-choice')
    expect(label.attributes('for')).toBeTruthy()

    const input = label.get('input[type="radio"]')
    expect(label.attributes('for')).toBe(input.attributes('id'))
  })

  test('passes name and value through to the input and omits name when not provided', () => {
    const named = mountChoice({ name: 'plan', value: 'pro' })
    const unnamed = mountChoice({ value: 'free' })

    expect(named.get('input').attributes('name')).toBe('plan')
    expect(named.get('input').attributes('value')).toBe('pro')
    expect((named.get('input').element as HTMLInputElement).value).toBe('pro')

    expect(unnamed.get('input').attributes('name')).toBeUndefined()
    expect(unnamed.get('input').attributes('value')).toBe('free')
  })

  test('keeps a numeric-style value as the exact string value', () => {
    const wrapper = mountChoice({ value: '42', modelValue: '1' })

    expect(wrapper.get('input').attributes('value')).toBe('42')
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('42')
  })

  test('uses a provided id on both the input and the label for attribute', () => {
    const wrapper = mountChoice({ id: 'plan-pro', value: 'pro' })

    expect(wrapper.get('input').attributes('id')).toBe('plan-pro')
    expect(wrapper.get('label').attributes('for')).toBe('plan-pro')
  })

  test('generates a non-empty id shared by the input and the label for attribute', () => {
    const wrapper = mountChoice({ value: 'pro' })

    const inputId = wrapper.get('input').attributes('id')
    expect(inputId).toBeTruthy()
    expect(wrapper.get('label').attributes('for')).toBe(inputId)
  })

  test('renders the label prop as the label text', () => {
    const wrapper = mountChoice({ value: 'pro', label: 'Pro plan' })

    expect(wrapper.get('label').text()).toBe('Pro plan')
  })

  test('renders no label text when neither label nor default slot is provided', () => {
    const wrapper = mountChoice({ value: 'pro' })

    expect(wrapper.get('label').text()).toBe('')
  })

  test('renders the default slot inside the label and lets it replace the label fallback', () => {
    const slotOnly = mountChoice({ value: 'pro' }, { slots: { default: 'Custom choice' } })
    const both = mountChoice(
      { value: 'pro', label: 'Pro plan' },
      { slots: { default: 'Custom choice' } },
    )

    expect(slotOnly.get('label').text()).toBe('Custom choice')
    expect(both.get('label').text()).toBe('Custom choice')
    expect(both.get('label').text()).not.toContain('Pro plan')
  })

  test('checks the input when modelValue matches value and leaves it unchecked otherwise', () => {
    const selected = mountChoice({ value: 'pro', modelValue: 'pro' })
    const other = mountChoice({ value: 'free', modelValue: 'pro' })
    const unchecked = mountChoice({ value: 'pro' })

    expect((selected.get('input').element as HTMLInputElement).checked).toBe(true)
    expect((other.get('input').element as HTMLInputElement).checked).toBe(false)
    expect((unchecked.get('input').element as HTMLInputElement).checked).toBe(false)
  })

  test('emits update:modelValue with the exact value when selected with setValue', async () => {
    const wrapper = mountChoice({ value: 'pro', modelValue: 'free' })

    await wrapper.get('input').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['pro']])
  })

  test('emits update:modelValue with the exact string value when selected with a click', async () => {
    const wrapper = mountChoice(
      { value: '42', modelValue: '1' },
      { attachTo: document.body },
    )

    const input = wrapper.get('input').element as HTMLInputElement
    input.click()
    await nextTick()

    const emitted = wrapper.emitted('update:modelValue')
    wrapper.unmount()

    expect(emitted).toEqual([['42']])
  })

  test('disabled puts the disabled attribute on the input only when true', () => {
    const byDefault = mountChoice({ value: 'pro' })
    const off = mountChoice({ value: 'pro', disabled: false })
    const on = mountChoice({ value: 'pro', disabled: true })

    expect(byDefault.get('input').attributes('disabled')).toBeUndefined()
    expect(off.get('input').attributes('disabled')).toBeUndefined()
    expect(on.get('input').attributes('disabled')).toBeDefined()
  })

  test('required adds the required attribute to the input only when true', () => {
    const byDefault = mountChoice({ value: 'pro' })
    const off = mountChoice({ value: 'pro', required: false })
    const on = mountChoice({ value: 'pro', required: true })

    expect(byDefault.get('input').attributes('required')).toBeUndefined()
    expect(off.get('input').attributes('required')).toBeUndefined()
    expect(on.get('input').attributes('required')).toBeDefined()
  })

  test('invalid adds aria-invalid true to the input only when true', () => {
    const byDefault = mountChoice({ value: 'pro' })
    const off = mountChoice({ value: 'pro', invalid: false })
    const on = mountChoice({ value: 'pro', invalid: true })

    expect(byDefault.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(off.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(on.get('input').attributes('aria-invalid')).toBe('true')
  })

  test('describedby maps to input aria-describedby when provided and is omitted otherwise', () => {
    const withDescribedBy = mountChoice({ value: 'pro', describedby: 'pro-help' })
    const without = mountChoice({ value: 'pro' })

    expect(withDescribedBy.get('input').attributes('aria-describedby')).toBe('pro-help')
    expect(without.get('input').attributes('aria-describedby')).toBeUndefined()
  })

  test('toggling required, invalid and describedby via setProps updates the input attributes', async () => {
    const wrapper = mountChoice({ value: 'pro' })

    expect(wrapper.get('input').attributes('required')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()

    await wrapper.setProps({ required: true, invalid: true, describedby: 'pro-help' })
    expect(wrapper.get('input').attributes('required')).toBeDefined()
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe('pro-help')

    await wrapper.setProps({ required: false, invalid: false, describedby: undefined })
    expect(wrapper.get('input').attributes('required')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
  })

  test('passes extra class attributes through to the root label alongside it-choice', () => {
    const wrapper = mountChoice({ value: 'pro' }, { attrs: { class: 'choice-extra' } })

    expect(wrapper.classes()).toContain('it-choice')
    expect(wrapper.classes()).toContain('choice-extra')
  })

  test('emits nothing on mount and does not emit update:modelValue on prop changes without user input', async () => {
    const wrapper = mountChoice({ value: 'pro', modelValue: 'free' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ modelValue: 'pro' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ modelValue: 'free' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('does not clear an already checked choice when clearable is omitted or false', async () => {
    const byDefault = mountChoice({ value: 'pro', modelValue: 'pro' })
    const explicitFalse = mountChoice({ value: 'pro', modelValue: 'pro', clearable: false })

    await byDefault.get('input').trigger('click')
    await explicitFalse.get('input').trigger('click')

    expect(byDefault.emitted('update:modelValue')).toBeUndefined()
    expect(explicitFalse.emitted('update:modelValue')).toBeUndefined()
  })

  test('still emits the value when selecting with setValue while clearable is false', async () => {
    const wrapper = mountChoice({ value: 'pro', modelValue: 'free', clearable: false })

    await wrapper.get('input').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['pro']])
  })

  test('clears the selection when clearable is true and the checked input is clicked', async () => {
    const wrapper = mountChoice({ value: 'pro', modelValue: 'pro', clearable: true })

    await wrapper.get('input').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
  })

  test('does not emit from the clear handler when clearable is true and the input is unchecked', async () => {
    const clicked = mountChoice({ value: 'pro', modelValue: 'free', clearable: true })
    const selected = mountChoice({ value: 'pro', modelValue: 'free', clearable: true })

    await clicked.get('input').trigger('click')
    const clickEmissions = clicked.emitted('update:modelValue') ?? []
    expect(clickEmissions.some((args) => args[0] === undefined)).toBe(false)

    await selected.get('input').setValue(true)

    expect(selected.emitted('update:modelValue')).toEqual([['pro']])
  })

  test('clicking an unselected clearable choice selects it and does not clear it after a microtask', async () => {
    const wrapper = mount(ClearableChoiceHost, {
      props: { value: 'pro', initialModelValue: 'free' },
      attachTo: document.body,
    })

    try {
      const choice = wrapper.findComponent(ItChoice)
      const input = wrapper.get('input')
      expect((input.element as HTMLInputElement).checked).toBe(false)

      await input.trigger('click')
      await nextTick()
      await Promise.resolve()

      expect(choice.emitted('update:modelValue')).toEqual([['pro']])
      expect((wrapper.get('input').element as HTMLInputElement).checked).toBe(true)

      await wrapper.get('input').trigger('click')
      await nextTick()
      await Promise.resolve()

      expect(choice.emitted('update:modelValue')).toEqual([['pro'], [undefined]])
      expect((wrapper.get('input').element as HTMLInputElement).checked).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })

  test('toggling clearable with setProps enables and disables clearing a checked choice', async () => {
    const enabled = mountChoice({ value: 'pro', modelValue: 'pro' })
    const disabled = mountChoice({ value: 'pro', modelValue: 'pro', clearable: true })

    await enabled.setProps({ clearable: true })
    await enabled.get('input').trigger('click')
    expect(enabled.emitted('update:modelValue')).toEqual([[undefined]])

    await disabled.setProps({ clearable: false })
    await disabled.get('input').trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
  })

  test('clearable is independent from disabled', () => {
    const enabled = mountChoice({ value: 'pro', clearable: true })
    const disabled = mountChoice({ value: 'pro', clearable: true, disabled: true })

    expect(enabled.get('input').attributes('disabled')).toBeUndefined()
    expect(disabled.get('input').attributes('disabled')).toBeDefined()
  })
})
