import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItTextarea from './ItTextarea.vue'

type TextareaProps = {
  id?: string
  placeholder?: string
  describedby?: string
  invalid?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary'
  rows?: number
  modelValue?: string
  maxlength?: number
  counter?: boolean
}

function mountTextarea(props: TextareaProps = {}) {
  return mount(ItTextarea, { props })
}

describe('ItTextarea', () => {
  test('renders a native textarea with the default classes and four rows', () => {
    const wrapper = mountTextarea()

    expect(wrapper.element.tagName).toBe('TEXTAREA')
    expect(wrapper.classes()).toContain('it-textarea')
    expect(wrapper.classes()).toContain('it-textarea-md')
    expect(wrapper.classes()).not.toContain('it-textarea-sm')
    expect(wrapper.classes()).not.toContain('it-textarea-lg')
    expect(wrapper.attributes('rows')).toBe('4')
  })

  test.each(['sm', 'md', 'lg'])('applies the size class for %s', (size) => {
    const wrapper = mountTextarea({ size: size as TextareaProps['size'] })

    expect(wrapper.classes()).toContain(`it-textarea-${size}`)
  })

  test('the primary variant adds it-textarea-primary and it is absent by default', () => {
    const byDefault = mountTextarea()
    const primary = mountTextarea({ variant: 'primary' })

    expect(byDefault.classes()).not.toContain('it-textarea-primary')
    expect(primary.classes()).toContain('it-textarea-primary')
  })

  test('passes id and placeholder through', () => {
    const wrapper = mountTextarea({ id: 'bio-textarea', placeholder: 'Tell us about you' })

    expect(wrapper.attributes('id')).toBe('bio-textarea')
    expect(wrapper.attributes('placeholder')).toBe('Tell us about you')
  })

  test('describedby maps to aria-describedby', () => {
    const withDescribedBy = mountTextarea({ describedby: 'bio-hint' })
    const without = mountTextarea()

    expect(withDescribedBy.attributes('aria-describedby')).toBe('bio-hint')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test('invalid adds it-textarea-invalid and aria-invalid, absent otherwise', () => {
    const valid = mountTextarea()
    const invalid = mountTextarea({ invalid: true })

    expect(valid.classes()).not.toContain('it-textarea-invalid')
    expect(valid.attributes('aria-invalid')).toBeUndefined()
    expect(invalid.classes()).toContain('it-textarea-invalid')
    expect(invalid.attributes('aria-invalid')).toBe('true')
  })

  test('disabled passes through', () => {
    const enabled = mountTextarea()
    const disabled = mountTextarea({ disabled: true })

    expect(enabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('disabled')).toBeDefined()
  })

  test('renders an incoming modelValue as the textarea value', () => {
    const wrapper = mountTextarea({ modelValue: 'existing note' })

    expect((wrapper.element as HTMLTextAreaElement).value).toBe('existing note')
  })

  test('emits update:modelValue while typing', async () => {
    const wrapper = mountTextarea()

    await wrapper.setValue('typed note')

    expect(wrapper.emitted('update:modelValue')).toEqual([['typed note']])
  })

  test('sets the maxlength attribute when provided, including zero', () => {
    const withMaxlength = mountTextarea({ maxlength: 120 })
    const withZero = mountTextarea({ maxlength: 0 })
    const without = mountTextarea()

    expect(withMaxlength.attributes('maxlength')).toBe('120')
    expect(withZero.attributes('maxlength')).toBe('0')
    expect(without.attributes('maxlength')).toBeUndefined()
  })

  test('updates the maxlength attribute when the prop changes', async () => {
    const wrapper = mountTextarea({ maxlength: 40 })

    await wrapper.setProps({ maxlength: 80 })
    expect(wrapper.attributes('maxlength')).toBe('80')

    await wrapper.setProps({ maxlength: undefined })
    expect(wrapper.attributes('maxlength')).toBeUndefined()
  })

  test('renders a plain textarea without counter markup by default', () => {
    const wrapper = mountTextarea({ counter: false })

    expect(wrapper.element.tagName).toBe('TEXTAREA')
    expect(wrapper.element.classList.contains('it-textarea')).toBe(true)
    expect(wrapper.find('.it-textarea-field').exists()).toBe(false)
    expect(wrapper.find('.it-textarea-counter').exists()).toBe(false)
  })

  test('counter mode wraps the textarea in a field with a counter', () => {
    const wrapper = mountTextarea({ counter: true })
    const field = wrapper.find('.it-textarea-field')
    const textarea = wrapper.find('textarea')
    const counters = wrapper.findAll('.it-textarea-counter')

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.element.classList.contains('it-textarea-field')).toBe(true)
    expect(field.exists()).toBe(true)
    expect(textarea.exists()).toBe(true)
    expect(textarea.element.classList.contains('it-textarea')).toBe(true)
    expect(counters).toHaveLength(1)
  })

  test('counter mode keeps textarea props and classes on the textarea element', () => {
    const wrapper = mountTextarea({
      counter: true,
      size: 'lg',
      variant: 'primary',
      invalid: true,
      id: 'bio-textarea',
      placeholder: 'Tell us about you',
      rows: 6,
      disabled: true,
      describedby: 'bio-hint',
    })
    const textarea = wrapper.find('textarea')

    expect(textarea.classes()).toContain('it-textarea')
    expect(textarea.classes()).toContain('it-textarea-lg')
    expect(textarea.classes()).toContain('it-textarea-primary')
    expect(textarea.classes()).toContain('it-textarea-invalid')
    expect(textarea.attributes('id')).toBe('bio-textarea')
    expect(textarea.attributes('placeholder')).toBe('Tell us about you')
    expect(textarea.attributes('rows')).toBe('6')
    expect(textarea.attributes('disabled')).toBeDefined()
    expect(textarea.attributes('aria-invalid')).toBe('true')
    const describedby = textarea.attributes('aria-describedby') ?? ''
    expect(describedby.split(/\s+/)).toContain('bio-hint')
    expect(describedby.split(/\s+/)).toContain(wrapper.get('.it-textarea-counter').attributes('id'))
  })

  test('counter has a non-empty id, aria-live="polite" and is referenced by the textarea', () => {
    const wrapper = mountTextarea({ counter: true, maxlength: 20 })
    const counter = wrapper.get('.it-textarea-counter')
    const textarea = wrapper.get('textarea')

    const counterId = counter.attributes('id')
    expect(counterId).toBeTruthy()
    expect(counter.attributes('aria-live')).toBe('polite')
    expect((textarea.attributes('aria-describedby') ?? '').split(/\s+/)).toContain(counterId)
  })

  test('counter mode merges the describedby prop with the counter id', () => {
    const wrapper = mountTextarea({ counter: true, describedby: 'bio-hint' })
    const counterId = wrapper.get('.it-textarea-counter').attributes('id')
    const describedby = (wrapper.get('textarea').attributes('aria-describedby') ?? '').split(/\s+/)

    expect(describedby).toContain('bio-hint')
    expect(describedby).toContain(counterId)
  })

  test('counter mode merges a passed aria-describedby attribute with the counter id', () => {
    const wrapper = mount(ItTextarea, {
      props: { counter: true, id: 'counter-textarea' },
      attrs: { 'aria-describedby': 'external-hint' },
    })
    const counterId = wrapper.get('.it-textarea-counter').attributes('id')
    const describedby = (wrapper.get('textarea').attributes('aria-describedby') ?? '').split(/\s+/)

    expect(describedby).toContain('external-hint')
    expect(describedby).toContain(counterId)
  })

  test('counter mode merges the describedby prop, aria-describedby attribute and counter id without dropping any', () => {
    const wrapper = mount(ItTextarea, {
      props: { counter: true, describedby: 'bio-hint', id: 'counter-textarea' },
      attrs: { 'aria-describedby': 'external-hint' },
    })
    const counterId = wrapper.get('.it-textarea-counter').attributes('id')
    const describedby = (wrapper.get('textarea').attributes('aria-describedby') ?? '').split(/\s+/)

    expect(counterId).toBeTruthy()
    expect(describedby).toContain('bio-hint')
    expect(describedby).toContain('external-hint')
    expect(describedby).toContain(counterId)
    expect(new Set(describedby).size).toBe(3)
  })

  test('without counter mode a describedby prop and a passed aria-describedby attribute are preserved', () => {
    const withProp = mountTextarea({ describedby: 'bio-hint' })
    const withAttr = mount(ItTextarea, {
      props: { id: 'bio-textarea' },
      attrs: { 'aria-describedby': 'external-hint' },
    })
    const withBoth = mount(ItTextarea, {
      props: { describedby: 'bio-hint', id: 'bio-textarea' },
      attrs: { 'aria-describedby': 'external-hint' },
    })
    const withPropAndUndefinedAttr = mount(ItTextarea, {
      props: { describedby: 'bio-hint', id: 'bio-textarea' },
      attrs: { 'aria-describedby': undefined },
    })
    const withAttrAndUndefinedProp = mount(ItTextarea, {
      props: { describedby: undefined, id: 'bio-textarea' },
      attrs: { 'aria-describedby': 'external-hint' },
    })

    expect(withProp.attributes('aria-describedby')).toBe('bio-hint')
    expect(withAttr.attributes('aria-describedby')).toBe('external-hint')
    const both = (withBoth.attributes('aria-describedby') ?? '').split(/\s+/)
    expect(both).toContain('bio-hint')
    expect(both).toContain('external-hint')
    expect(withPropAndUndefinedAttr.attributes('aria-describedby')).toBe('bio-hint')
    expect(withAttrAndUndefinedProp.attributes('aria-describedby')).toBe('external-hint')
  })

  test('counter shows the current model length without maxlength', () => {
    const omitted = mountTextarea({ counter: true })
    const empty = mountTextarea({ counter: true, modelValue: '' })
    const filled = mountTextarea({ counter: true, modelValue: 'hello' })

    expect(omitted.find('.it-textarea-counter').text()).toBe('0')
    expect(empty.find('.it-textarea-counter').text()).toBe('0')
    expect(filled.find('.it-textarea-counter').text()).toBe('5')
  })

  test('counter shows length and maxlength when maxlength is set', () => {
    const empty = mountTextarea({ counter: true, maxlength: 10 })
    const filled = mountTextarea({ counter: true, modelValue: 'hello', maxlength: 10 })

    expect(empty.find('.it-textarea-counter').text()).toBe('0 / 10')
    expect(filled.find('.it-textarea-counter').text()).toBe('5 / 10')
  })

  test('counter without maxlength never applies the limit class regardless of content length', () => {
    const filled = mountTextarea({ counter: true, modelValue: 'hello' })
    const long = mountTextarea({
      counter: true,
      modelValue: 'a very long piece of text that exceeds any typical limit value',
    })

    expect(filled.find('.it-textarea-counter').text()).toBe('5')
    expect(filled.find('.it-textarea-counter').classes()).not.toContain(
      'it-textarea-counter-limit',
    )
    expect(long.find('.it-textarea-counter').text()).toBe(
      `${'a very long piece of text that exceeds any typical limit value'.length}`,
    )
    expect(long.find('.it-textarea-counter').classes()).not.toContain(
      'it-textarea-counter-limit',
    )
  })

  test('counter applies the limit class only when the length reaches maxlength', () => {
    const below = mountTextarea({ counter: true, modelValue: '1234', maxlength: 5 })
    const atLimit = mountTextarea({ counter: true, modelValue: '12345', maxlength: 5 })
    const overLimit = mountTextarea({ counter: true, modelValue: '123456', maxlength: 5 })

    expect(below.find('.it-textarea-counter').classes()).not.toContain(
      'it-textarea-counter-limit',
    )
    expect(atLimit.find('.it-textarea-counter').classes()).toContain(
      'it-textarea-counter-limit',
    )
    expect(overLimit.find('.it-textarea-counter').classes()).toContain(
      'it-textarea-counter-limit',
    )
  })

  test('updating modelValue and maxlength updates counter text and limit class', async () => {
    const wrapper = mountTextarea({ counter: true, modelValue: 'hi', maxlength: 10 })
    const counter = () => wrapper.find('.it-textarea-counter')

    expect(counter().text()).toBe('2 / 10')
    expect(counter().classes()).not.toContain('it-textarea-counter-limit')

    await wrapper.setProps({ modelValue: 'hello' })
    expect(counter().text()).toBe('5 / 10')
    expect(counter().classes()).not.toContain('it-textarea-counter-limit')

    await wrapper.setProps({ maxlength: 5 })
    expect(counter().text()).toBe('5 / 5')
    expect(counter().classes()).toContain('it-textarea-counter-limit')

    await wrapper.setProps({ maxlength: 20 })
    expect(counter().text()).toBe('5 / 20')
    expect(counter().classes()).not.toContain('it-textarea-counter-limit')
  })

  test('passes extra attributes to the textarea in default and counter modes', () => {
    const defaultWrapper = mount(ItTextarea, {
      props: { id: 'default-textarea' },
      attrs: { class: 'custom-textarea' },
    })
    const counterWrapper = mount(ItTextarea, {
      props: { counter: true, id: 'counter-textarea' },
      attrs: { class: 'custom-textarea' },
    })
    const textarea = counterWrapper.find('textarea')

    expect(defaultWrapper.attributes('id')).toBe('default-textarea')
    expect(defaultWrapper.classes()).toContain('it-textarea')
    expect(defaultWrapper.classes()).toContain('custom-textarea')
    expect(textarea.attributes('id')).toBe('counter-textarea')
    expect(textarea.classes()).toContain('it-textarea')
    expect(textarea.classes()).toContain('custom-textarea')
  })

  test('does not emit update:modelValue when props change alone', async () => {
    const wrapper = mountTextarea({ counter: true, modelValue: 'hello', maxlength: 10 })

    await wrapper.setProps({ modelValue: 'hello there' })
    await wrapper.setProps({ maxlength: 20 })
    await wrapper.setProps({ counter: false })
    await wrapper.setProps({ counter: true })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
