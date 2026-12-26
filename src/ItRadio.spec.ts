import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItRadio from './ItRadio.vue'

type RadioProps = {
  id?: string
  name?: string
  value: string
  label?: string
  disabled?: boolean
  modelValue?: string
  required?: boolean
  invalid?: boolean
  describedby?: string
}

function mountRadio(props: Omit<RadioProps, 'value'> & Partial<RadioProps>) {
  return mount(ItRadio, { props: { name: 'group', value: 'group-a', ...props } })
}

describe('ItRadio', () => {
  test('renders a label it-check wrapper around a native it-radio input', () => {
    const wrapper = mountRadio({ value: 'a' })

    const label = wrapper.get('label')
    expect(label.classes()).toContain('it-check')

    const input = label.get('input[type="radio"]')
    expect(input.classes()).toContain('it-radio')
  })

  test('passes the shared name prop through', () => {
    const first = mountRadio({ name: 'plan', value: 'free' })
    const second = mountRadio({ name: 'plan', value: 'pro' })

    expect(first.get('input').attributes('name')).toBe('plan')
    expect(second.get('input').attributes('name')).toBe('plan')
  })

  test('checks the radio whose value matches the model', () => {
    const selected = mountRadio({ name: 'plan', value: 'pro', modelValue: 'pro' })
    const other = mountRadio({ name: 'plan', value: 'free', modelValue: 'pro' })

    expect(selected.get('input').element.checked).toBe(true)
    expect(other.get('input').element.checked).toBe(false)
  })

  test('emits update:modelValue with the option value when selected', async () => {
    const wrapper = mountRadio({ name: 'plan', value: 'pro', modelValue: 'free' })

    await wrapper.get('input').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['pro']])
  })

  test('passes a provided id through to the input', () => {
    const wrapper = mountRadio({ id: 'plan-pro', value: 'pro' })

    expect(wrapper.get('input').attributes('id')).toBe('plan-pro')
  })

  test('generates a stable id used by both the label for attribute and the input', () => {
    const wrapper = mountRadio({ value: 'pro' })

    const inputId = wrapper.get('input').attributes('id')
    expect(inputId).toBeTruthy()

    const forAttribute = wrapper.get('label').attributes('for')
    expect(forAttribute).toBe(inputId)
  })

  test('renders the label prop as a span when provided and no span otherwise', () => {
    const withLabel = mountRadio({ value: 'pro', label: 'Pro plan' })
    const withoutLabel = mountRadio({ value: 'pro' })

    const span = withLabel.get('label').find('span')
    expect(span.exists()).toBe(true)
    expect(span.text()).toBe('Pro plan')

    expect(withoutLabel.get('label').find('span').exists()).toBe(false)
  })

  test('renders default slot content in place of the label prop', () => {
    const wrapper = mount(ItRadio, {
      props: { name: 'plan', value: 'pro', label: 'Fallback label' },
      slots: {
        default: '<strong>Pro</strong> <em>plan</em>',
      },
    })

    const label = wrapper.get('label')
    expect(label.get('span strong').text()).toBe('Pro')
    expect(label.get('span em').text()).toBe('plan')
    expect(label.get('span').text()).toBe('Pro plan')
    expect(label.get('span').text()).not.toBe('Fallback label')
  })

  test('keeps the label prop as fallback when no default slot is provided', () => {
    const wrapper = mountRadio({ value: 'pro', label: 'Pro plan' })

    const span = wrapper.get('label').find('span')
    expect(span.exists()).toBe(true)
    expect(span.text()).toBe('Pro plan')
  })

  test('renders the label span when default slot is provided without a label prop', () => {
    const wrapper = mount(ItRadio, {
      props: { name: 'plan', value: 'pro' },
      slots: { default: 'Slot label' },
    })

    const span = wrapper.get('label').find('span')
    expect(span.exists()).toBe(true)
    expect(span.text()).toBe('Slot label')
  })

  test('renders no label span when neither label prop nor default slot is provided', () => {
    const wrapper = mountRadio({ value: 'pro' })

    expect(wrapper.get('label').find('span').exists()).toBe(false)
  })

  test('disabled passes through to the input', () => {
    const enabled = mountRadio({ value: 'pro' })
    const disabled = mountRadio({ value: 'pro', disabled: true })

    expect(enabled.get('input').attributes('disabled')).toBeUndefined()
    expect(disabled.get('input').attributes('disabled')).toBeDefined()
  })

  test('sets required only when true', () => {
    const byDefault = mountRadio({ value: 'pro' })
    const explicitFalse = mountRadio({ value: 'pro', required: false })
    const required = mountRadio({ value: 'pro', required: true })

    expect(byDefault.get('input').attributes('required')).toBeUndefined()
    expect(explicitFalse.get('input').attributes('required')).toBeUndefined()
    expect(required.get('input').attributes('required')).toBeDefined()
  })

  test('sets aria-invalid to true only when invalid is true', () => {
    const byDefault = mountRadio({ value: 'pro' })
    const explicitFalse = mountRadio({ value: 'pro', invalid: false })
    const invalid = mountRadio({ value: 'pro', invalid: true })

    expect(byDefault.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(explicitFalse.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(invalid.get('input').attributes('aria-invalid')).toBe('true')
  })

  test('forwards describedby to aria-describedby when provided and omits it otherwise', () => {
    const described = mountRadio({ value: 'pro', describedby: 'plan-help' })
    const plain = mountRadio({ value: 'pro' })

    expect(described.get('input').attributes('aria-describedby')).toBe('plan-help')
    expect(plain.get('input').attributes('aria-describedby')).toBeUndefined()
  })
})
