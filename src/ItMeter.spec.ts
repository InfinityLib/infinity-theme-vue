import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItMeter from './ItMeter.vue'

type MeterProps = {
  value: number
  label: string
  min?: number
  max?: number
  low?: number
  high?: number
  optimum?: number
}

function mountMeter(props: MeterProps) {
  return mount(ItMeter, { props })
}

describe('ItMeter', () => {
  test('renders a native meter with the default classes and attributes', () => {
    const wrapper = mountMeter({ value: 50, label: 'Storage usage' })

    expect(wrapper.element.tagName).toBe('METER')
    expect(wrapper.classes()).toContain('it-meter')
    expect(wrapper.attributes('aria-label')).toBe('Storage usage')
    expect(wrapper.attributes('min')).toBe('0')
    expect(wrapper.attributes('max')).toBe('100')
    expect(wrapper.attributes('value')).toBe('50')
    expect(wrapper.attributes('low')).toBeUndefined()
    expect(wrapper.attributes('high')).toBeUndefined()
    expect(wrapper.attributes('optimum')).toBeUndefined()
  })

  test('renders a value of 0 as value="0"', () => {
    const wrapper = mountMeter({ value: 0, label: 'Storage usage' })

    expect(wrapper.attributes('value')).toBe('0')
  })

  test('passes custom value, min and max through as attributes', () => {
    const wrapper = mountMeter({ value: 25, label: 'Storage usage', min: 10, max: 50 })

    expect(wrapper.attributes('value')).toBe('25')
    expect(wrapper.attributes('min')).toBe('10')
    expect(wrapper.attributes('max')).toBe('50')
  })

  test('forwards low, high and optimum as attributes', () => {
    const wrapper = mountMeter({
      value: 50,
      label: 'Storage usage',
      low: 20,
      high: 80,
      optimum: 40,
    })

    expect(wrapper.attributes('low')).toBe('20')
    expect(wrapper.attributes('high')).toBe('80')
    expect(wrapper.attributes('optimum')).toBe('40')
  })

  test('renders low, high and optimum of 0 as "0" instead of omitting them', () => {
    const wrapper = mountMeter({
      value: 50,
      label: 'Storage usage',
      low: 0,
      high: 0,
      optimum: 0,
    })

    expect(wrapper.attributes('low')).toBe('0')
    expect(wrapper.attributes('high')).toBe('0')
    expect(wrapper.attributes('optimum')).toBe('0')
  })

  test('updates value, min, max, low, high, optimum and label with setProps', async () => {
    const wrapper = mountMeter({
      value: 25,
      label: 'Initial label',
      min: 10,
      max: 50,
      low: 10,
      high: 40,
      optimum: 30,
    })

    await wrapper.setProps({
      value: 75,
      label: 'Updated label',
      min: 0,
      max: 200,
      low: 0,
      high: 150,
      optimum: 100,
    })

    expect(wrapper.attributes('value')).toBe('75')
    expect(wrapper.attributes('min')).toBe('0')
    expect(wrapper.attributes('max')).toBe('200')
    expect(wrapper.attributes('low')).toBe('0')
    expect(wrapper.attributes('high')).toBe('150')
    expect(wrapper.attributes('optimum')).toBe('100')
    expect(wrapper.attributes('aria-label')).toBe('Updated label')
  })

  test('passes normal attributes such as id and an extra class through to the root meter', () => {
    const wrapper = mount(ItMeter, {
      props: { value: 50, label: 'Storage usage' },
      attrs: { id: 'meter-1', class: 'custom-meter' },
    })

    expect(wrapper.element.tagName).toBe('METER')
    expect(wrapper.attributes('id')).toBe('meter-1')
    expect(wrapper.classes()).toContain('it-meter')
    expect(wrapper.classes()).toContain('custom-meter')
    expect(wrapper.attributes('aria-label')).toBe('Storage usage')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountMeter({
      value: 25,
      label: 'Storage usage',
      min: 0,
      max: 100,
      low: 10,
      high: 80,
      optimum: 50,
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      value: 75,
      label: 'Updated usage',
      min: 10,
      max: 200,
      low: 20,
      high: 150,
      optimum: 100,
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
