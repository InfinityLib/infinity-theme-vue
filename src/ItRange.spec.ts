import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { nextTick } from 'vue'

import ItRange from './ItRange.vue'

type RangeProps = {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  describedby?: string
  name?: string
  modelValue?: number
}

function mountRange(props: RangeProps = {}) {
  return mount(ItRange, { props: { modelValue: 50, ...props } })
}

function readProgress(element: Element): string {
  return (element as HTMLInputElement).style.getPropertyValue('--it-range-progress').trim()
}

describe('ItRange', () => {
  test('renders a native range input with the it-range class', () => {
    const wrapper = mountRange()

    expect(wrapper.element.tagName).toBe('INPUT')
    expect(wrapper.attributes('type')).toBe('range')
    expect(wrapper.classes()).toContain('it-range')
  })

  test('defaults min to 0, max to 100 and step to 1', () => {
    const wrapper = mountRange()

    expect(wrapper.attributes('min')).toBe('0')
    expect(wrapper.attributes('max')).toBe('100')
    expect(wrapper.attributes('step')).toBe('1')
  })

  test('passes min, max and step through', () => {
    const wrapper = mountRange({ min: 5, max: 25, step: 5 })

    expect(wrapper.attributes('min')).toBe('5')
    expect(wrapper.attributes('max')).toBe('25')
    expect(wrapper.attributes('step')).toBe('5')
  })

  test('renders the incoming modelValue as the input value', () => {
    const wrapper = mountRange({ modelValue: 75 })

    expect((wrapper.element as HTMLInputElement).value).toBe('75')
  })

  test('emits update:modelValue as a number when set through the DOM', async () => {
    const wrapper = mountRange({ modelValue: 50 })

    await wrapper.setValue(75)

    const calls = wrapper.emitted('update:modelValue') ?? []
    expect(calls).toHaveLength(1)
    expect(calls[0]).toHaveLength(1)
    const emitted = (calls[0] as unknown[])[0]
    expect(emitted).toBe(75)
    expect(typeof emitted).toBe('number')
  })

  test('emits a numeric update:modelValue from a directly dispatched input event', async () => {
    const wrapper = mountRange({ modelValue: 50 })
    const input = wrapper.get('input').element as HTMLInputElement
    input.value = '40'
    const event = new Event('input', { bubbles: true, cancelable: true })

    input.dispatchEvent(event)
    await nextTick()

    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([[40]])
    expect(typeof (wrapper.emitted('update:modelValue')?.[0] as unknown[])[0]).toBe('number')
  })

  test('disabled passes through', () => {
    const enabled = mountRange()
    const disabled = mountRange({ disabled: true })

    expect(enabled.attributes('disabled')).toBeUndefined()
    expect(disabled.attributes('disabled')).toBeDefined()
  })

  test('describedby maps to aria-describedby', () => {
    const withDescribedBy = mountRange({ describedby: 'volume-hint' })
    const without = mountRange()

    expect(withDescribedBy.attributes('aria-describedby')).toBe('volume-hint')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test.each([
    { modelValue: 40, expected: '40%' },
    { modelValue: 0, expected: '0%' },
    { modelValue: 100, expected: '100%' },
  ])(
    'sets --it-range-progress inline to $expected for modelValue $modelValue over the default range',
    ({ modelValue, expected }) => {
      const wrapper = mountRange({ modelValue })

      expect(readProgress(wrapper.element)).toBe(expected)
    },
  )

  test('clamps --it-range-progress below min to 0%', () => {
    const wrapper = mountRange({ modelValue: -20, min: 0 })

    expect(readProgress(wrapper.element)).toBe('0%')
  })

  test('clamps --it-range-progress above max to 100%', () => {
    const wrapper = mountRange({ modelValue: 150, max: 100 })

    expect(readProgress(wrapper.element)).toBe('100%')
  })

  test.each([
    { min: 10, max: 20, modelValue: 15, expected: '50%' },
    { min: 0, max: 200, modelValue: 50, expected: '25%' },
  ])(
    'computes --it-range-progress of $expected for a custom range [$min, $max] with modelValue $modelValue',
    ({ min, max, modelValue, expected }) => {
      const wrapper = mountRange({ min, max, modelValue })

      expect(readProgress(wrapper.element)).toBe(expected)
    },
  )

  test('sets --it-range-progress to 0% without NaN or invalid values when min equals max', () => {
    const wrapper = mountRange({ min: 10, max: 10, modelValue: 10 })

    const progress = readProgress(wrapper.element)
    expect(progress).toBe('0%')
    expect(progress).not.toContain('NaN')
    expect(progress).not.toBe('')
  })

  test('sets --it-range-progress to 0% when modelValue is missing', () => {
    const wrapper = mount(ItRange)

    expect(readProgress(wrapper.element)).toBe('0%')
  })

  test('updates --it-range-progress when props change through setProps', async () => {
    const wrapper = mountRange({ modelValue: 50, min: 0, max: 100 })

    expect(readProgress(wrapper.element)).toBe('50%')

    await wrapper.setProps({ modelValue: 80 })
    expect(readProgress(wrapper.element)).toBe('80%')

    await wrapper.setProps({ max: 200 })
    expect(readProgress(wrapper.element)).toBe('40%')
  })

  test('exposes --it-range-progress as a trimmed inline style custom property', () => {
    const wrapper = mountRange({ modelValue: 40, min: 0, max: 100 })
    const style = (wrapper.element as HTMLInputElement).style

    expect(style.getPropertyValue('--it-range-progress').trim()).toBe('40%')
    expect((wrapper.attributes('style') ?? '')).toContain('--it-range-progress')
  })

  test('renders without a model using min as the value and a min-based progress', () => {
    const defaultWrapper = mount(ItRange)
    expect((defaultWrapper.element as HTMLInputElement).value).toBe('0')
    expect(readProgress(defaultWrapper.element)).toBe('0%')

    const customMin = mount(ItRange, { props: { min: 5, max: 25 } })
    expect((customMin.element as HTMLInputElement).value).toBe('5')
    expect(readProgress(customMin.element)).toBe('0%')
  })

  test('emits update:modelValue as a number when set through the DOM without a model', async () => {
    const wrapper = mount(ItRange, { props: { min: 0, max: 100 } })

    await wrapper.setValue(40)

    const calls = wrapper.emitted('update:modelValue') ?? []
    expect(calls).toEqual([[40]])
    expect(typeof (calls[0] as unknown[])[0]).toBe('number')
  })

  test('emits a numeric update:modelValue from a directly dispatched input event without a model', async () => {
    const wrapper = mount(ItRange, { props: { min: 0, max: 100 } })
    const input = wrapper.get('input').element as HTMLInputElement
    input.value = '25'
    const event = new Event('input', { bubbles: true, cancelable: true })

    input.dispatchEvent(event)
    await nextTick()

    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([[25]])
    expect(typeof (wrapper.emitted('update:modelValue')?.[0] as unknown[])[0]).toBe('number')
  })

  test('forwards the name attribute when provided and omits it otherwise', () => {
    const named = mountRange({ name: 'volume' })
    const unnamed = mountRange()

    expect(named.attributes('name')).toBe('volume')
    expect(unnamed.attributes('name')).toBeUndefined()
  })
})
