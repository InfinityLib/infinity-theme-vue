import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItAlert from './ItAlert.vue'

const VARIANTS = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'ghost'] as const

type AlertProps = {
  variant?: (typeof VARIANTS)[number]
  live?: boolean
}

function mountAlert(props: AlertProps = {}, slot = 'Message') {
  return mount(ItAlert, {
    props,
    slots: { default: slot },
  })
}

describe('ItAlert', () => {
  test('renders a div with the defaults: it-alert, info, no role, slot text', () => {
    const wrapper = mountAlert()

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-alert')
    expect(wrapper.classes()).toContain('it-alert-info')
    for (const other of VARIANTS) {
      if (other !== 'info') {
        expect(wrapper.classes(), `default variant vs ${other}`).not.toContain(`it-alert-${other}`)
      }
    }
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(Object.keys(wrapper.attributes()).filter((name) => name.startsWith('aria-'))).toEqual([])
    expect(wrapper.text()).toContain('Message')
  })

  test.each(VARIANTS)('applies the variant class for %s and no other variant', (variant) => {
    const wrapper = mountAlert({ variant })

    expect(wrapper.classes()).toContain('it-alert')
    expect(wrapper.classes()).toContain(`it-alert-${variant}`)
    for (const other of VARIANTS) {
      if (other !== variant) {
        expect(wrapper.classes(), `variant ${variant} vs ${other}`).not.toContain(`it-alert-${other}`)
      }
    }
  })

  test('renders slot content containing markup inside the root div', () => {
    const wrapper = mountAlert({}, '<strong>Alert</strong> <a href="#">details</a>')

    const root = wrapper.get('div.it-alert')
    expect(root.find('strong').text()).toBe('Alert')
    expect(root.find('a').attributes('href')).toBe('#')
    expect(root.text()).toContain('details')
  })

  test('live omitted or false leaves role absent, live true sets role="status"', () => {
    const byDefault = mountAlert()
    const off = mountAlert({ live: false })
    const on = mountAlert({ live: true })

    expect(byDefault.attributes('role')).toBeUndefined()
    expect(off.attributes('role')).toBeUndefined()
    expect(on.attributes('role')).toBe('status')
  })

  test('emits nothing on mount and no update:modelValue', () => {
    const wrapper = mountAlert()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
