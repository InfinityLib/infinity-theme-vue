import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItBadge from './ItBadge.vue'

const VARIANTS = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'ghost'] as const
const SIZES = ['sm', 'md'] as const

type BadgeProps = {
  variant?: (typeof VARIANTS)[number]
  size?: (typeof SIZES)[number]
  outline?: boolean
  soft?: boolean
  removable?: boolean
  removeLabel?: string
  disabled?: boolean
}

function mountBadge(props: BadgeProps = {}, slot = 'Label') {
  return mount(ItBadge, {
    props,
    slots: { default: slot },
  })
}

describe('ItBadge', () => {
  test('renders a span with the defaults: it-badge, neutral, and no md size class', () => {
    const wrapper = mountBadge()

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('it-badge')
    expect(wrapper.classes()).toContain('it-badge-neutral')
    expect(wrapper.classes()).not.toContain('it-badge-md')
  })

  test.each(VARIANTS)('applies the variant class for %s and no other variant', (variant) => {
    const wrapper = mountBadge({ variant })

    expect(wrapper.classes()).toContain(`it-badge-${variant}`)
    for (const other of VARIANTS) {
      if (other !== variant) {
        expect(wrapper.classes(), `variant ${variant} vs ${other}`).not.toContain(`it-badge-${other}`)
      }
    }
  })

  test.each(SIZES)('applies the size class for %s and no other size', (size) => {
    const wrapper = mountBadge({ size })

    if (size === 'md') {
      expect(wrapper.classes()).not.toContain('it-badge-md')
    } else {
      expect(wrapper.classes()).toContain(`it-badge-${size}`)
    }
    for (const other of SIZES) {
      if (other !== size) {
        expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-badge-${other}`)
      }
    }
  })

  test('does not emit it-badge-md for the default size', () => {
    const wrapper = mountBadge()

    expect(wrapper.classes()).toContain('it-badge')
    expect(wrapper.classes()).not.toContain('it-badge-md')
  })

  test('does not apply the outline class by default and only when outline is true', () => {
    const byDefault = mountBadge()
    const off = mountBadge({ outline: false })
    const on = mountBadge({ outline: true })

    expect(byDefault.classes()).not.toContain('it-badge-outline')
    expect(off.classes()).not.toContain('it-badge-outline')
    expect(on.classes()).toContain('it-badge-outline')
  })

  test('does not apply the soft class by default and only when soft is true', () => {
    const byDefault = mountBadge()
    const off = mountBadge({ soft: false })
    const on = mountBadge({ soft: true })

    expect(byDefault.classes()).not.toContain('it-badge-soft')
    expect(off.classes()).not.toContain('it-badge-soft')
    expect(on.classes()).toContain('it-badge-soft')
  })

  test('renders the default slot content inside the root span', () => {
    const wrapper = mountBadge({}, 'New')

    expect(wrapper.get('span.it-badge').text()).toContain('New')
  })

  test('does not render a remove button by default or when removable is false', () => {
    const byDefault = mountBadge()
    const off = mountBadge({ removable: false })

    expect(byDefault.find('button').exists()).toBe(false)
    expect(off.find('button').exists()).toBe(false)
  })

  test('renders a remove button when removable is true', () => {
    const wrapper = mountBadge({ removable: true })

    const button = wrapper.get('button')
    expect(button.attributes('type')).toBe('button')
    expect(button.classes()).toContain('it-badge-remove')
  })

  test('renders the slot content before the remove button', () => {
    const wrapper = mountBadge({ removable: true }, 'Label')

    const html = wrapper.html()
    const slotIndex = html.indexOf('Label')
    const buttonIndex = html.indexOf('<button')

    expect(slotIndex).toBeGreaterThan(-1)
    expect(buttonIndex).toBeGreaterThan(-1)
    expect(slotIndex).toBeLessThan(buttonIndex)
  })

  test('uses "Remove" as the default remove label and accepts a custom removeLabel', () => {
    const byDefault = mountBadge({ removable: true })
    const custom = mountBadge({ removable: true, removeLabel: 'Delete item' })

    expect(byDefault.get('button').attributes('aria-label')).toBe('Remove')
    expect(custom.get('button').attributes('aria-label')).toBe('Delete item')
  })

  test('renders a decorative svg icon inside the remove button', () => {
    const wrapper = mountBadge({ removable: true })

    const icon = wrapper.get('button svg')
    expect(icon.attributes('aria-hidden')).toBe('true')
  })

  test('the remove button is enabled by default and disabled only when disabled is true', () => {
    const byDefault = mountBadge({ removable: true })
    const off = mountBadge({ removable: true, disabled: false })
    const on = mountBadge({ removable: true, disabled: true })

    expect(byDefault.get('button').attributes('disabled')).toBeUndefined()
    expect(off.get('button').attributes('disabled')).toBeUndefined()
    expect(on.get('button').attributes('disabled')).toBeDefined()
  })

  test('emits remove once when the enabled remove button is clicked', async () => {
    const wrapper = mountBadge({ removable: true })

    await wrapper.get('button').trigger('click')

    const calls = wrapper.emitted('remove') ?? []
    expect(calls).toHaveLength(1)
  })

  test('does not emit remove when the disabled remove button is clicked', async () => {
    const wrapper = mountBadge({ removable: true, disabled: true })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('remove')).toBeUndefined()
  })

  test('emits nothing on mount and never emits remove without removable', async () => {
    const wrapper = mountBadge()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.emitted('remove')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('does not emit update:modelValue when the remove button is clicked', async () => {
    const wrapper = mountBadge({ removable: true })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('remove')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
