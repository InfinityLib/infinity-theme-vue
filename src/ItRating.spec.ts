import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItRating from './ItRating.vue'

type RatingProps = {
  label: string
  name?: string
  max?: number
  disabled?: boolean
  modelValue?: number
}

type RatingAttrs = {
  id?: string
  class?: string
}

function mountRating(props: RatingProps, attrs: RatingAttrs = {}) {
  return mount(ItRating, { props, attrs })
}

function getInputs(wrapper: ReturnType<typeof mountRating>) {
  return wrapper.findAll('input[type="radio"]')
}

function getRadioValues(wrapper: ReturnType<typeof mountRating>) {
  return getInputs(wrapper).map((input) => input.attributes('value'))
}

function getCheckedValues(wrapper: ReturnType<typeof mountRating>) {
  return getInputs(wrapper)
    .filter((input) => (input.element as HTMLInputElement).checked)
    .map((input) => input.attributes('value'))
}

function getAccessibleLabels(wrapper: ReturnType<typeof mountRating>) {
  return getInputs(wrapper).map((input) => input.attributes('aria-label'))
}

describe('ItRating', () => {
  test('renders a root div with it-rating, role radiogroup and aria-label', () => {
    const wrapper = mountRating({ label: 'Product rating' })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-rating')
    expect(wrapper.attributes('role')).toBe('radiogroup')
    expect(wrapper.attributes('aria-label')).toBe('Product rating')
  })

  test('renders one label option per star with a radio input and decorative svg icon', () => {
    const wrapper = mountRating({ label: 'Rating' })
    const options = wrapper.findAll('label.it-rating-option')

    expect(options).toHaveLength(5)

    for (const [index, option] of options.entries()) {
      const input = option.get('input[type="radio"]')
      expect(input.attributes('value')).toBe(String(index + 1))

      const icon = option.get('svg.it-rating-icon')
      expect(icon.attributes('aria-hidden')).toBe('true')
      expect(icon.attributes('focusable')).toBe('false')
    }
  })

  test('renders five stars by default', () => {
    const wrapper = mountRating({ label: 'Rating' })

    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(5)
    expect(getRadioValues(wrapper)).toEqual(['1', '2', '3', '4', '5'])
  })

  test.each([
    { max: 3, expected: ['1', '2', '3'] },
    { max: 10, expected: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  ])('renders $max stars for a custom max', ({ max, expected }) => {
    const wrapper = mountRating({ label: 'Rating', max })

    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(expected.length)
    expect(getRadioValues(wrapper)).toEqual(expected)
  })

  test.each([0, -1, -5])('clamps max %s to one star', (max) => {
    const wrapper = mountRating({ label: 'Rating', max })

    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(1)
    expect(getRadioValues(wrapper)).toEqual(['1'])
    expect(getAccessibleLabels(wrapper)).toEqual(['1 out of 1'])
  })

  test('truncates fractional max values', () => {
    const wrapper = mountRating({ label: 'Rating', max: 3.9 })

    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(3)
    expect(getRadioValues(wrapper)).toEqual(['1', '2', '3'])
    expect(getAccessibleLabels(wrapper)).toEqual(['1 out of 3', '2 out of 3', '3 out of 3'])
  })

  test.each([
    { label: 'NaN', value: Number.NaN },
    { label: 'Infinity', value: Number.POSITIVE_INFINITY },
  ])('falls back to five stars for non-finite max $label', ({ value }) => {
    const wrapper = mountRating({ label: 'Rating', max: value })

    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(5)
    expect(getRadioValues(wrapper)).toEqual(['1', '2', '3', '4', '5'])
    expect(getAccessibleLabels(wrapper)).toEqual([
      '1 out of 5',
      '2 out of 5',
      '3 out of 5',
      '4 out of 5',
      '5 out of 5',
    ])
  })

  test('gives every radio an accessible label of "<star> out of <max>"', () => {
    const wrapper = mountRating({ label: 'Rating' })

    expect(getAccessibleLabels(wrapper)).toEqual([
      '1 out of 5',
      '2 out of 5',
      '3 out of 5',
      '4 out of 5',
      '5 out of 5',
    ])
  })

  test('updating max with setProps re-renders the star list and accessible labels', async () => {
    const wrapper = mountRating({ label: 'Rating', max: 2 })

    expect(getRadioValues(wrapper)).toEqual(['1', '2'])
    expect(getAccessibleLabels(wrapper)).toEqual(['1 out of 2', '2 out of 2'])

    await wrapper.setProps({ max: 4 })
    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(4)
    expect(getRadioValues(wrapper)).toEqual(['1', '2', '3', '4'])
    expect(getAccessibleLabels(wrapper)).toEqual([
      '1 out of 4',
      '2 out of 4',
      '3 out of 4',
      '4 out of 4',
    ])

    await wrapper.setProps({ max: 0 })
    expect(wrapper.findAll('label.it-rating-option')).toHaveLength(1)
    expect(getRadioValues(wrapper)).toEqual(['1'])
    expect(getAccessibleLabels(wrapper)).toEqual(['1 out of 1'])
  })

  test('uses the provided name for every radio input', () => {
    const wrapper = mountRating({ label: 'Rating', name: 'product-rating' })

    const names = getInputs(wrapper).map((input) => input.attributes('name'))
    expect(names).toHaveLength(5)
    for (const name of names) {
      expect(name).toBe('product-rating')
    }
  })

  test('shares one generated non-empty name across all radio inputs when name is omitted', () => {
    const wrapper = mountRating({ label: 'Rating' })

    const names = getInputs(wrapper).map((input) => input.attributes('name'))
    expect(names).toHaveLength(5)
    expect(names[0]).toBeTruthy()

    for (const name of names) {
      expect(name).toBe(names[0])
      expect(name).not.toBe('')
    }
  })

  test('checks no radio when modelValue is omitted', () => {
    const wrapper = mountRating({ label: 'Rating' })

    for (const input of getInputs(wrapper)) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(getCheckedValues(wrapper)).toEqual([])
  })

  test('checks only the radio matching an in-range modelValue', () => {
    const wrapper = mountRating({ label: 'Rating', modelValue: 3 })

    expect(getCheckedValues(wrapper)).toEqual(['3'])
  })

  test('emits update:modelValue with the numeric star value when a radio is selected', async () => {
    const wrapper = mountRating({ label: 'Rating', modelValue: 1 })

    const fourth = getInputs(wrapper)[3]
    await fourth.setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([[4]])
    expect(typeof wrapper.emitted('update:modelValue')?.[0]?.[0]).toBe('number')
  })

  test('emits update:modelValue with the numeric star value when a radio value changes', async () => {
    const wrapper = mountRating({ label: 'Rating', modelValue: 1 })

    const second = getInputs(wrapper)[1]
    await second.setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([[2]])
  })

  test('updating modelValue with setProps moves the checked state', async () => {
    const wrapper = mountRating({ label: 'Rating', modelValue: 2 })

    expect(getCheckedValues(wrapper)).toEqual(['2'])

    await wrapper.setProps({ modelValue: 5 })
    expect(getCheckedValues(wrapper)).toEqual(['5'])

    await wrapper.setProps({ modelValue: 1 })
    expect(getCheckedValues(wrapper)).toEqual(['1'])
  })

  test.each([0, 6, -1])('checks no radio for out-of-range modelValue %s', (modelValue) => {
    const wrapper = mountRating({ label: 'Rating', modelValue })

    expect(getCheckedValues(wrapper)).toEqual([])
  })

  test('checks no radio when modelValue exceeds the current max', () => {
    const wrapper = mountRating({ label: 'Rating', max: 3, modelValue: 4 })

    expect(getCheckedValues(wrapper)).toEqual([])
  })

  test('disables every radio only when disabled is true', () => {
    const byDefault = mountRating({ label: 'Rating' })
    const off = mountRating({ label: 'Rating', disabled: false })
    const on = mountRating({ label: 'Rating', disabled: true })

    for (const input of getInputs(byDefault)) {
      expect(input.attributes('disabled')).toBeUndefined()
    }
    for (const input of getInputs(off)) {
      expect(input.attributes('disabled')).toBeUndefined()
    }
    for (const input of getInputs(on)) {
      expect(input.attributes('disabled')).toBeDefined()
    }
  })

  test('passes id and extra class through to the root div while keeping it-rating', () => {
    const wrapper = mountRating(
      { label: 'Rating' },
      { id: 'product-rating', class: 'custom-rating' },
    )

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.attributes('id')).toBe('product-rating')
    expect(wrapper.classes()).toContain('it-rating')
    expect(wrapper.classes()).toContain('custom-rating')
  })

  test('emits nothing on mount and no update:modelValue on prop changes without user input', async () => {
    const wrapper = mountRating({ label: 'Rating' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      label: 'Updated rating',
      name: 'updated-rating',
      max: 4,
      disabled: true,
      modelValue: 2,
    })
    expect(wrapper.attributes('aria-label')).toBe('Updated rating')

    await wrapper.setProps({
      label: 'Rating again',
      name: undefined,
      max: 5,
      disabled: false,
      modelValue: 4,
    })
    expect(wrapper.attributes('aria-label')).toBe('Rating again')

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
