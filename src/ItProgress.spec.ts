import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItProgress from './ItProgress.vue'

const VARIANTS = ['neutral', 'accent', 'success', 'warning', 'danger'] as const

type ProgressProps = {
  label: string
  value?: number
  max?: number
  variant?: (typeof VARIANTS)[number]
}

type MountProgressProps = Omit<ProgressProps, 'label'>

function mountProgress(props: MountProgressProps = {}) {
  return mount(ItProgress, {
    props: { label: 'Upload progress', ...props },
  })
}

describe('ItProgress', () => {
  test('renders a native progress element with the default classes and attributes', () => {
    const wrapper = mountProgress()

    expect(wrapper.element.tagName).toBe('PROGRESS')
    expect(wrapper.classes()).toContain('it-progress')
    expect(wrapper.classes()).toContain('it-progress-accent')
    for (const other of VARIANTS) {
      if (other !== 'accent') {
        expect(wrapper.classes(), `default variant vs ${other}`).not.toContain(`it-progress-${other}`)
      }
    }
    expect(wrapper.attributes('aria-label')).toBe('Upload progress')
    expect(wrapper.attributes('max')).toBe('100')
    expect(wrapper.attributes('value')).toBeUndefined()
  })

  test.each(VARIANTS)('applies the variant class for %s and no other variant', (variant) => {
    const wrapper = mountProgress({ variant })

    expect(wrapper.classes()).toContain(`it-progress-${variant}`)
    for (const other of VARIANTS) {
      if (other !== variant) {
        expect(wrapper.classes(), `variant ${variant} vs ${other}`).not.toContain(`it-progress-${other}`)
      }
    }
  })

  test('omitting value renders no value attribute', () => {
    const wrapper = mountProgress()

    expect(wrapper.attributes('value')).toBeUndefined()
  })

  test('renders a value of 0 as value="0"', () => {
    const wrapper = mountProgress({ value: 0 })

    expect(wrapper.attributes('value')).toBe('0')
  })

  test('renders value as a numeric string attribute', () => {
    const wrapper = mountProgress({ value: 60 })

    expect(wrapper.attributes('value')).toBe('60')
  })

  test('passes a custom max through as an attribute', () => {
    const wrapper = mountProgress({ max: 200 })

    expect(wrapper.attributes('max')).toBe('200')
  })

  test('emits nothing on mount and does not emit update:modelValue on prop changes', async () => {
    const wrapper = mountProgress()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ value: 60 })
    await wrapper.setProps({ value: 80, max: 200 })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
