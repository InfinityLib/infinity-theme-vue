import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItOption from './ItOption.vue'

type OptionProps = {
  value: string
  text?: string
}

function mountOption(props: OptionProps, slots?: Record<string, string>) {
  return mount(ItOption, { props, slots })
}

describe('ItOption', () => {
  test('renders a native option with the given value and text', () => {
    const wrapper = mountOption({ value: 'alpha', text: 'Alpha choice' })

    expect(wrapper.element.tagName).toBe('OPTION')
    expect(wrapper.attributes('value')).toBe('alpha')
    expect(wrapper.text()).toBe('Alpha choice')
    expect((wrapper.element as HTMLOptionElement).value).toBe('alpha')
  })

  test('keeps a numeric-style value as the given value attribute', () => {
    const wrapper = mountOption({ value: '42', text: 'Version 42' })

    expect(wrapper.attributes('value')).toBe('42')
    expect(wrapper.text()).toBe('Version 42')
    expect((wrapper.element as HTMLOptionElement).value).toBe('42')
  })

  test('renders default slot content instead of the text prop', () => {
    const wrapper = mountOption(
      { value: 'alpha', text: 'Alpha choice' },
      { default: 'Alpha from slot' },
    )

    expect(wrapper.text()).toBe('Alpha from slot')
    expect(wrapper.text()).not.toBe('Alpha choice')
  })

  test('preserves rich markup from the default slot over the text prop', () => {
    const wrapper = mountOption(
      { value: 'alpha', text: 'Alpha choice' },
      { default: '<strong class="option-title">Alpha</strong> <em>rich</em>' },
    )

    const strong = wrapper.get('strong')
    expect(strong.classes()).toContain('option-title')
    expect(strong.text()).toBe('Alpha')
    expect(wrapper.get('em').text()).toBe('rich')
    expect(wrapper.text()).toBe('Alpha rich')
  })

  test('renders the default slot when text is omitted', () => {
    const wrapper = mountOption(
      { value: 'beta' },
      { default: 'Beta from slot' },
    )

    expect(wrapper.element.tagName).toBe('OPTION')
    expect(wrapper.attributes('value')).toBe('beta')
    expect((wrapper.element as HTMLOptionElement).value).toBe('beta')
    expect(wrapper.text()).toBe('Beta from slot')
  })

  test('falls back to the text prop when no default slot is provided', () => {
    const wrapper = mountOption({ value: 'gamma', text: 'Gamma choice' })

    expect(wrapper.attributes('value')).toBe('gamma')
    expect(wrapper.text()).toBe('Gamma choice')
  })

  test('keeps the value attribute correct when rendering default slot content', () => {
    const wrapper = mountOption(
      { value: '42', text: 'Fallback text' },
      { default: 'Slot text for 42' },
    )

    expect(wrapper.attributes('value')).toBe('42')
    expect((wrapper.element as HTMLOptionElement).value).toBe('42')
    expect(wrapper.text()).toBe('Slot text for 42')
  })
})
