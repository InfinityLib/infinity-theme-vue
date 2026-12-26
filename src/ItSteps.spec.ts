import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItSteps from './ItSteps.vue'

const LABEL_PLACEMENTS = ['end', 'start', 'top', 'bottom'] as const

type ItStepsProps = {
  steps: string[]
  current: number
  vertical?: boolean
  labelPlacement?: (typeof LABEL_PLACEMENTS)[number]
}

function mountSteps(overrides: Partial<ItStepsProps> = {}) {
  return mount(ItSteps, {
    props: {
      steps: ['Account', 'Profile', 'Done'],
      current: 0,
      ...overrides,
    },
  })
}

describe('ItSteps', () => {
  test('renders a native ol with the default classes and no vertical class', () => {
    const wrapper = mountSteps()

    expect(wrapper.element.tagName).toBe('OL')
    expect(wrapper.classes()).toContain('it-steps')
    expect(wrapper.classes()).not.toContain('it-steps-vertical')
  })

  test('renders one li.it-step per step in order with no aria-current on non-current items', () => {
    const wrapper = mountSteps({ current: 1 })
    const items = wrapper.findAll('li')

    expect(items).toHaveLength(3)
    expect(items.map((item) => item.text())).toEqual(['Account', 'Profile', 'Done'])
    items.forEach((item, index) => {
      expect(item.classes()).toEqual(['it-step'])
      if (index !== 1) {
        expect(item.attributes('aria-current')).toBeUndefined()
      }
    })
  })

  test.each([0, 1])('marks only the item at current index %i with aria-current="step"', (current) => {
    const wrapper = mountSteps({ current })
    const items = wrapper.findAll('li')

    const marked = items.filter((item) => item.attributes('aria-current') === 'step')
    expect(marked).toHaveLength(1)
    expect(marked[0]!.element).toBe(items[current]!.element)
    expect(items[current]!.attributes('aria-current')).toBe('step')
  })

  test('renders no list items for an empty steps array', () => {
    const wrapper = mountSteps({ steps: [], current: 0 })

    expect(wrapper.element.tagName).toBe('OL')
    expect(wrapper.classes()).toContain('it-steps')
    expect(wrapper.findAll('li')).toHaveLength(0)
  })

  test.each([-1, 3])('leaves every item without aria-current when current is out of range (%i)', (current) => {
    const wrapper = mountSteps({ current })
    const items = wrapper.findAll('li')

    expect(items).toHaveLength(3)
    items.forEach((item) => {
      expect(item.attributes('aria-current')).toBeUndefined()
    })
  })

  test('vertical adds it-steps-vertical only when true', () => {
    const byDefault = mountSteps()
    const off = mountSteps({ vertical: false })
    const on = mountSteps({ vertical: true })

    expect(byDefault.classes()).not.toContain('it-steps-vertical')
    expect(off.classes()).not.toContain('it-steps-vertical')
    expect(on.classes()).toContain('it-steps-vertical')
    expect(on.classes()).toContain('it-steps')
  })

  test('updating current moves aria-current="step" to the new index', async () => {
    const wrapper = mountSteps({ current: 0 })

    await wrapper.setProps({ current: 2 })

    const items = wrapper.findAll('li')
    items.forEach((item, index) => {
      if (index === 2) {
        expect(item.attributes('aria-current')).toBe('step')
      } else {
        expect(item.attributes('aria-current')).toBeUndefined()
      }
    })
  })

  test('updating vertical adds and removes it-steps-vertical', async () => {
    const wrapper = mountSteps({ vertical: false })

    await wrapper.setProps({ vertical: true })
    expect(wrapper.classes()).toContain('it-steps-vertical')

    await wrapper.setProps({ vertical: false })
    expect(wrapper.classes()).not.toContain('it-steps-vertical')
  })

  test('emits no label placement class for the default end placement', () => {
    const wrapper = mountSteps()

    expect(wrapper.classes()).toContain('it-steps')
    for (const placement of LABEL_PLACEMENTS) {
      expect(wrapper.classes(), `default label placement vs ${placement}`).not.toContain(
        `it-steps-label-${placement}`,
      )
    }
  })

  test.each(LABEL_PLACEMENTS)(
    'applies the label placement class for %s and no other placement',
    (labelPlacement) => {
      const wrapper = mountSteps({ labelPlacement })

      expect(wrapper.classes()).toContain('it-steps')
      if (labelPlacement === 'end') {
        expect(wrapper.classes()).not.toContain('it-steps-label-end')
      } else {
        expect(wrapper.classes()).toContain(`it-steps-label-${labelPlacement}`)
      }
      for (const other of LABEL_PLACEMENTS) {
        if (other !== labelPlacement) {
          expect(wrapper.classes(), `label placement ${labelPlacement} vs ${other}`).not.toContain(
            `it-steps-label-${other}`,
          )
        }
      }
    },
  )

  test('changing labelPlacement replaces the placement class on the root', async () => {
    const wrapper = mountSteps({ labelPlacement: 'end' })

    expect(wrapper.classes()).not.toContain('it-steps-label-end')

    await wrapper.setProps({ labelPlacement: 'top' })

    expect(wrapper.classes()).toContain('it-steps-label-top')
    expect(wrapper.classes()).not.toContain('it-steps-label-end')
    for (const other of LABEL_PLACEMENTS) {
      if (other !== 'top') {
        expect(wrapper.classes(), `updated label placement vs ${other}`).not.toContain(
          `it-steps-label-${other}`,
        )
      }
    }

    await wrapper.setProps({ labelPlacement: 'end' })

    expect(wrapper.classes()).not.toContain('it-steps-label-end')
    expect(wrapper.classes()).not.toContain('it-steps-label-top')
  })

  test('renders duplicate step labels and marks only the current index with aria-current', () => {
    const wrapper = mountSteps({ steps: ['Account', 'Account', 'Account'], current: 1 })
    const items = wrapper.findAll('li')

    expect(items).toHaveLength(3)
    expect(items.map((item) => item.text())).toEqual(['Account', 'Account', 'Account'])
    const marked = items.filter((item) => item.attributes('aria-current') === 'step')
    expect(marked).toHaveLength(1)
    expect(marked[0]!.element).toBe(items[1]!.element)
    expect(items[1]!.attributes('aria-current')).toBe('step')
    expect(items[0]!.attributes('aria-current')).toBeUndefined()
    expect(items[2]!.attributes('aria-current')).toBeUndefined()
  })

  test('vertical orientation combines with label placement classes', () => {
    const wrapper = mountSteps({ vertical: true, labelPlacement: 'bottom' })

    expect(wrapper.classes()).toContain('it-steps')
    expect(wrapper.classes()).toContain('it-steps-label-bottom')
    expect(wrapper.classes()).toContain('it-steps-vertical')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountSteps()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ current: 2, vertical: true })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
