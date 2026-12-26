import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItInput from './ItInput.vue'

type InputProps = {
  id?: string
  name?: string
  placeholder?: string
  autocomplete?: string
  describedby?: string
  invalid?: boolean
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  minlength?: number
  maxlength?: number
  pattern?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary'
  modelValue?: string | number
}

function mountInput(props: InputProps = {}) {
  return mount(ItInput, { props })
}

describe('ItInput', () => {
  test('renders a native text input with the default classes', () => {
    const wrapper = mountInput()

    expect(wrapper.element.tagName).toBe('INPUT')
    expect(wrapper.attributes('type')).toBe('text')
    expect(wrapper.classes()).toContain('it-input')
    expect(wrapper.classes()).toContain('it-input-md')
    expect(wrapper.classes()).not.toContain('it-input-sm')
    expect(wrapper.classes()).not.toContain('it-input-lg')
  })

  test.each(['sm', 'md', 'lg'])('applies the size class for %s', (size) => {
    const wrapper = mountInput({ size: size as InputProps['size'] })

    expect(wrapper.classes()).toContain(`it-input-${size}`)
  })

  test('the primary variant adds it-input-primary and it is absent by default', () => {
    const byDefault = mountInput()
    const primary = mountInput({ variant: 'primary' })

    expect(byDefault.classes()).not.toContain('it-input-primary')
    expect(primary.classes()).toContain('it-input-primary')
  })

  test('passes id, name, placeholder and autocomplete through', () => {
    const wrapper = mountInput({
      id: 'email-input',
      name: 'email',
      placeholder: 'you@example.com',
      autocomplete: 'email',
    })

    expect(wrapper.attributes('id')).toBe('email-input')
    expect(wrapper.attributes('name')).toBe('email')
    expect(wrapper.attributes('placeholder')).toBe('you@example.com')
    expect(wrapper.attributes('autocomplete')).toBe('email')
  })

  test('describedby maps to aria-describedby', () => {
    const withDescribedBy = mountInput({ describedby: 'email-hint' })
    const without = mountInput()

    expect(withDescribedBy.attributes('aria-describedby')).toBe('email-hint')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test('invalid adds it-input-invalid and aria-invalid, absent otherwise', () => {
    const valid = mountInput()
    const invalid = mountInput({ invalid: true })

    expect(valid.classes()).not.toContain('it-input-invalid')
    expect(valid.attributes('aria-invalid')).toBeUndefined()
    expect(invalid.classes()).toContain('it-input-invalid')
    expect(invalid.attributes('aria-invalid')).toBe('true')
  })

  test('disabled passes through', () => {
    const enabled = mountInput()
    const disabled = mountInput({ disabled: true })

    expect(enabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('disabled')).toBeDefined()
  })

  test('renders an incoming modelValue as the input value', () => {
    const text = mountInput({ modelValue: 'prefilled' })
    const number = mountInput({ modelValue: 42 })

    expect((text.element as HTMLInputElement).value).toBe('prefilled')
    expect((number.element as HTMLInputElement).value).toBe('42')
  })

  test('emits update:modelValue while typing', async () => {
    const wrapper = mountInput()

    await wrapper.setValue('typed value')

    expect(wrapper.emitted('update:modelValue')).toEqual([['typed value']])
  })

  test('emits update:modelValue on each keystroke', async () => {
    const wrapper = mountInput()

    await wrapper.setValue('a')
    await wrapper.setValue('ab')

    expect(wrapper.emitted('update:modelValue')).toEqual([['a'], ['ab']])
  })

  test('omits readonly, required, min, max, step, minlength, maxlength and pattern by default', () => {
    const wrapper = mountInput()
    const withFalseFlags = mountInput({ readonly: false, required: false })

    for (const attribute of [
      'readonly',
      'required',
      'min',
      'max',
      'step',
      'minlength',
      'maxlength',
      'pattern',
    ]) {
      expect(wrapper.attributes(attribute)).toBeUndefined()
      expect(withFalseFlags.attributes(attribute)).toBeUndefined()
    }
  })

  test('readonly and required reflect their boolean props', () => {
    const enabled = mountInput()
    const both = mountInput({ readonly: true, required: true })
    const falseFlags = mountInput({ readonly: false, required: false })

    expect(enabled.attributes('readonly')).toBeUndefined()
    expect(enabled.attributes('required')).toBeUndefined()
    expect(falseFlags.attributes('readonly')).toBeUndefined()
    expect(falseFlags.attributes('required')).toBeUndefined()
    expect(both.attributes('readonly')).toBeDefined()
    expect(both.attributes('required')).toBeDefined()
  })

  test('renders numeric min, max and step as attributes', () => {
    const wrapper = mountInput({ min: 1, max: 10, step: 2 })

    expect(wrapper.attributes('min')).toBe('1')
    expect(wrapper.attributes('max')).toBe('10')
    expect(wrapper.attributes('step')).toBe('2')
  })

  test('renders zero min and max as "0" instead of omitting them', () => {
    const wrapper = mountInput({ min: 0, max: 0 })

    expect(wrapper.attributes('min')).toBe('0')
    expect(wrapper.attributes('max')).toBe('0')
  })

  test('passes string min, max and step values through', () => {
    const wrapper = mountInput({ min: '1', max: '10', step: 'any' })

    expect(wrapper.attributes('min')).toBe('1')
    expect(wrapper.attributes('max')).toBe('10')
    expect(wrapper.attributes('step')).toBe('any')
  })

  test('renders minlength, maxlength and pattern attributes', () => {
    const wrapper = mountInput({
      minlength: 2,
      maxlength: 8,
      pattern: '[A-Z]{3}',
    })

    expect(wrapper.attributes('minlength')).toBe('2')
    expect(wrapper.attributes('maxlength')).toBe('8')
    expect(wrapper.attributes('pattern')).toBe('[A-Z]{3}')
  })

  test('renders zero minlength and maxlength as "0"', () => {
    const wrapper = mountInput({ minlength: 0, maxlength: 0 })

    expect(wrapper.attributes('minlength')).toBe('0')
    expect(wrapper.attributes('maxlength')).toBe('0')
  })

  test('updates constraint and flag attributes through setProps', async () => {
    const wrapper = mountInput()

    await wrapper.setProps({
      readonly: true,
      required: true,
      min: 1,
      max: 10,
      step: 2,
      minlength: 2,
      maxlength: 8,
      pattern: '[A-Z]{3}',
    })

    expect(wrapper.attributes('readonly')).toBeDefined()
    expect(wrapper.attributes('required')).toBeDefined()
    expect(wrapper.attributes('min')).toBe('1')
    expect(wrapper.attributes('max')).toBe('10')
    expect(wrapper.attributes('step')).toBe('2')
    expect(wrapper.attributes('minlength')).toBe('2')
    expect(wrapper.attributes('maxlength')).toBe('8')
    expect(wrapper.attributes('pattern')).toBe('[A-Z]{3}')

    await wrapper.setProps({
      readonly: false,
      required: false,
      min: undefined,
      max: undefined,
      step: undefined,
      minlength: undefined,
      maxlength: undefined,
      pattern: undefined,
    })

    expect(wrapper.attributes('readonly')).toBeUndefined()
    expect(wrapper.attributes('required')).toBeUndefined()
    expect(wrapper.attributes('min')).toBeUndefined()
    expect(wrapper.attributes('max')).toBeUndefined()
    expect(wrapper.attributes('step')).toBeUndefined()
    expect(wrapper.attributes('minlength')).toBeUndefined()
    expect(wrapper.attributes('maxlength')).toBeUndefined()
    expect(wrapper.attributes('pattern')).toBeUndefined()
  })

  test('updates constraint values through setProps', async () => {
    const wrapper = mountInput({
      min: 1,
      max: 10,
      step: 2,
      minlength: 2,
      maxlength: 8,
      pattern: '[A-Z]{3}',
    })

    await wrapper.setProps({
      min: 0,
      max: 0,
      step: 'any',
      minlength: 0,
      maxlength: 0,
      pattern: '[0-9]+',
    })

    expect(wrapper.attributes('min')).toBe('0')
    expect(wrapper.attributes('max')).toBe('0')
    expect(wrapper.attributes('step')).toBe('any')
    expect(wrapper.attributes('minlength')).toBe('0')
    expect(wrapper.attributes('maxlength')).toBe('0')
    expect(wrapper.attributes('pattern')).toBe('[0-9]+')
  })

  test('constraint attributes coexist with existing props and extra classes', () => {
    const wrapper = mount(ItInput, {
      props: {
        placeholder: 'Quantity',
        disabled: true,
        size: 'lg',
        variant: 'primary',
        invalid: true,
        readonly: true,
        required: true,
        min: 1,
        max: 10,
        step: 2,
        minlength: 1,
        maxlength: 3,
        pattern: '[0-9]{3}',
      },
      attrs: { type: 'number', class: 'custom-input' },
    })

    expect(wrapper.attributes('type')).toBe('number')
    expect(wrapper.attributes('placeholder')).toBe('Quantity')
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('it-input-lg')
    expect(wrapper.classes()).toContain('it-input-primary')
    expect(wrapper.classes()).toContain('it-input-invalid')
    expect(wrapper.attributes('aria-invalid')).toBe('true')
    expect(wrapper.classes()).toContain('custom-input')
    expect(wrapper.attributes('readonly')).toBeDefined()
    expect(wrapper.attributes('required')).toBeDefined()
    expect(wrapper.attributes('min')).toBe('1')
    expect(wrapper.attributes('max')).toBe('10')
    expect(wrapper.attributes('step')).toBe('2')
    expect(wrapper.attributes('minlength')).toBe('1')
    expect(wrapper.attributes('maxlength')).toBe('3')
    expect(wrapper.attributes('pattern')).toBe('[0-9]{3}')
  })

  test('changing constraint and flag props alone does not emit update:modelValue', async () => {
    const wrapper = mountInput()

    await wrapper.setProps({
      readonly: true,
      required: true,
      min: 1,
      max: 10,
      step: 2,
      minlength: 2,
      maxlength: 8,
      pattern: '[A-Z]{3}',
    })
    await wrapper.setProps({
      readonly: false,
      required: false,
      min: undefined,
      max: undefined,
      step: undefined,
      minlength: undefined,
      maxlength: undefined,
      pattern: undefined,
    })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
