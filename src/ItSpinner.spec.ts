import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItSpinner from './ItSpinner.vue'

const VARIANTS = ['accent', 'neutral', 'success', 'warning', 'danger', 'current'] as const
const SIZES = ['sm', 'md', 'lg'] as const
const SHAPES = ['circle', 'square'] as const

type SpinnerProps = {
  variant?: (typeof VARIANTS)[number]
  size?: (typeof SIZES)[number]
  shape?: (typeof SHAPES)[number]
  label?: string
}

function mountSpinner(props: SpinnerProps = {}) {
  return mount(ItSpinner, { props })
}

describe('ItSpinner', () => {
  test('renders a native span with no text content and the default classes', () => {
    const wrapper = mountSpinner()

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.text()).toBe('')
    expect(wrapper.classes()).toContain('it-spinner')
    expect(wrapper.classes()).toContain('it-spinner-accent')
    expect(wrapper.classes()).toContain('it-spinner-md')
  })

  test('applies no variant class other than accent by default', () => {
    const wrapper = mountSpinner()

    for (const other of VARIANTS) {
      if (other !== 'accent') {
        expect(wrapper.classes(), `default variant vs ${other}`).not.toContain(`it-spinner-${other}`)
      }
    }
  })

  test.each(VARIANTS)('applies the variant class for %s and no other variant', (variant) => {
    const wrapper = mountSpinner({ variant })

    expect(wrapper.classes()).toContain(`it-spinner-${variant}`)
    for (const other of VARIANTS) {
      if (other !== variant) {
        expect(wrapper.classes(), `variant ${variant} vs ${other}`).not.toContain(`it-spinner-${other}`)
      }
    }
  })

  test('updating variant with setProps replaces the variant class', async () => {
    const wrapper = mountSpinner({ variant: 'accent' })

    expect(wrapper.classes()).toContain('it-spinner-accent')

    await wrapper.setProps({ variant: 'danger' })
    expect(wrapper.classes()).toContain('it-spinner-danger')
    expect(wrapper.classes()).not.toContain('it-spinner-accent')

    await wrapper.setProps({ variant: 'current' })
    expect(wrapper.classes()).toContain('it-spinner-current')
    expect(wrapper.classes()).not.toContain('it-spinner-danger')
  })

  test('applies no size class other than md by default', () => {
    const wrapper = mountSpinner()

    for (const other of SIZES) {
      if (other !== 'md') {
        expect(wrapper.classes(), `default size vs ${other}`).not.toContain(`it-spinner-${other}`)
      }
    }
  })

  test.each(SIZES)('applies the size class for %s and no other size', (size) => {
    const wrapper = mountSpinner({ size })

    expect(wrapper.classes()).toContain(`it-spinner-${size}`)
    for (const other of SIZES) {
      if (other !== size) {
        expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-spinner-${other}`)
      }
    }
  })

  test('updating size with setProps replaces the size class', async () => {
    const wrapper = mountSpinner({ size: 'md' })

    expect(wrapper.classes()).toContain('it-spinner-md')

    await wrapper.setProps({ size: 'lg' })
    expect(wrapper.classes()).toContain('it-spinner-lg')
    expect(wrapper.classes()).not.toContain('it-spinner-md')

    await wrapper.setProps({ size: 'sm' })
    expect(wrapper.classes()).toContain('it-spinner-sm')
    expect(wrapper.classes()).not.toContain('it-spinner-lg')
  })

  test('applies the circle shape class by default and not the square shape class', () => {
    const wrapper = mountSpinner()

    expect(wrapper.classes()).toContain('it-spinner-circle')
    expect(wrapper.classes()).not.toContain('it-spinner-square')
  })

  test.each(SHAPES)('applies the shape class for %s and no other shape', (shape) => {
    const wrapper = mountSpinner({ shape })

    expect(wrapper.classes()).toContain(`it-spinner-${shape}`)
    for (const other of SHAPES) {
      if (other !== shape) {
        expect(wrapper.classes(), `shape ${shape} vs ${other}`).not.toContain(`it-spinner-${other}`)
      }
    }
  })

  test('updating shape with setProps replaces the shape class', async () => {
    const wrapper = mountSpinner({ shape: 'circle' })

    expect(wrapper.classes()).toContain('it-spinner-circle')
    expect(wrapper.classes()).not.toContain('it-spinner-square')

    await wrapper.setProps({ shape: 'square' })
    expect(wrapper.classes()).toContain('it-spinner-square')
    expect(wrapper.classes()).not.toContain('it-spinner-circle')

    await wrapper.setProps({ shape: 'circle' })
    expect(wrapper.classes()).toContain('it-spinner-circle')
    expect(wrapper.classes()).not.toContain('it-spinner-square')
  })

  test('combines shape independently with variant and size', () => {
    const wrapper = mountSpinner({ shape: 'square', variant: 'danger', size: 'lg' })

    expect(wrapper.classes()).toContain('it-spinner-square')
    expect(wrapper.classes()).toContain('it-spinner-danger')
    expect(wrapper.classes()).toContain('it-spinner-lg')
    expect(wrapper.classes()).not.toContain('it-spinner-circle')
  })

  test('is decorative with aria-hidden="true" when label is omitted', () => {
    const wrapper = mountSpinner()

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('is decorative with aria-hidden="true" when label is explicitly undefined', () => {
    const wrapper = mountSpinner({ label: undefined })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('exposes role="status" and renders an sr-only label when label is a non-empty string', () => {
    const wrapper = mountSpinner({ label: 'Loading' })

    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    const srOnly = wrapper.get('.it-sr-only')
    expect(srOnly.text()).toBe('Loading')
  })

  test('treats an empty label string as decorative', () => {
    const wrapper = mountSpinner({ label: '' })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('updating label with setProps adds and removes role, aria-hidden and the sr-only child', async () => {
    const wrapper = mountSpinner()

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)

    await wrapper.setProps({ label: 'Saving' })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.get('.it-sr-only').text()).toBe('Saving')

    await wrapper.setProps({ label: undefined })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('passes normal attributes such as id and an extra class through to the root span', () => {
    const wrapper = mount(ItSpinner, {
      props: {},
      attrs: { id: 'spinner-1', class: 'custom-spinner' },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.attributes('id')).toBe('spinner-1')
    expect(wrapper.classes()).toContain('it-spinner')
    expect(wrapper.classes()).toContain('custom-spinner')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountSpinner()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ variant: 'warning', size: 'lg', label: 'Loading' })
    await wrapper.setProps({ variant: 'neutral', size: 'sm', label: undefined })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
