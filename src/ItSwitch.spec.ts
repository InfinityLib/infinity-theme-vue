import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItSwitch from './ItSwitch.vue'

const SIZES = ['sm', 'md', 'lg'] as const

type SwitchProps = {
  id?: string
  label?: string
  disabled?: boolean
  size?: (typeof SIZES)[number]
  modelValue?: boolean
  name?: string
  required?: boolean
  invalid?: boolean
  describedby?: string
}

function mountSwitch(props: SwitchProps = {}) {
  return mount(ItSwitch, { props })
}

describe('ItSwitch', () => {
  test('renders a label.it-switch with the default classes and a native switch input', () => {
    const wrapper = mountSwitch()

    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.classes()).toContain('it-switch')
    expect(wrapper.classes()).not.toContain('it-switch-md')
    expect(wrapper.classes()).not.toContain('it-switch-sm')
    expect(wrapper.classes()).not.toContain('it-switch-lg')

    const input = wrapper.get('input')
    expect(input.attributes('type')).toBe('checkbox')
    expect(input.attributes('role')).toBe('switch')
    expect(input.attributes('aria-checked')).toBe('false')
    expect(input.classes()).toContain('it-switch-control')
    expect((input.element as HTMLInputElement).checked).toBe(false)
  })

  test('renders exactly one track span with aria-hidden="true" and no label span by default', () => {
    const wrapper = mountSwitch()

    const tracks = wrapper.findAll('.it-switch-track')
    expect(tracks).toHaveLength(1)
    expect(tracks[0]!.element.tagName).toBe('SPAN')
    expect(tracks[0]!.attributes('aria-hidden')).toBe('true')
    expect(wrapper.findAll('.it-switch-label')).toHaveLength(0)
  })

  test('renders the input, track and optional label span in order inside the label', () => {
    const wrapper = mountSwitch({ label: 'Notifications' })

    const html = wrapper.html()
    const inputIndex = html.indexOf('<input')
    const trackIndex = html.indexOf('it-switch-track')
    const labelIndex = html.indexOf('it-switch-label')

    expect(inputIndex).toBeGreaterThan(-1)
    expect(trackIndex).toBeGreaterThan(inputIndex)
    expect(labelIndex).toBeGreaterThan(trackIndex)
    expect(wrapper.findAll('.it-switch-control')).toHaveLength(1)
    expect(wrapper.findAll('.it-switch-track')).toHaveLength(1)
    expect(wrapper.findAll('.it-switch-label')).toHaveLength(1)
    expect(wrapper.get('.it-switch-label').text()).toBe('Notifications')
  })

  test('renders the label prop as .it-switch-label when provided and omits it otherwise', () => {
    const withLabel = mountSwitch({ label: 'Enable notifications' })
    const withoutLabel = mountSwitch()

    const labelSpan = withLabel.get('.it-switch-label')
    expect(labelSpan.element.tagName).toBe('SPAN')
    expect(labelSpan.text()).toBe('Enable notifications')
    expect(withoutLabel.find('.it-switch-label').exists()).toBe(false)
  })

  test('renders default slot content inside .it-switch-label in place of the label prop', () => {
    const wrapper = mount(ItSwitch, {
      props: { label: 'Fallback label' },
      slots: {
        default: '<strong>Enable</strong> <em>notifications</em>',
      },
    })

    const labelSpan = wrapper.get('.it-switch-label')
    expect(labelSpan.element.tagName).toBe('SPAN')
    expect(labelSpan.get('strong').text()).toBe('Enable')
    expect(labelSpan.get('em').text()).toBe('notifications')
    expect(labelSpan.text()).toBe('Enable notifications')
    expect(labelSpan.text()).not.toBe('Fallback label')
  })

  test('keeps the label prop as fallback inside .it-switch-label when no default slot is provided', () => {
    const wrapper = mountSwitch({ label: 'Enable notifications' })

    const labelSpan = wrapper.get('.it-switch-label')
    expect(labelSpan.element.tagName).toBe('SPAN')
    expect(labelSpan.text()).toBe('Enable notifications')
  })

  test('renders .it-switch-label when default slot is provided without a label prop', () => {
    const wrapper = mount(ItSwitch, {
      slots: { default: 'Slot label' },
    })

    const labelSpan = wrapper.get('.it-switch-label')
    expect(labelSpan.element.tagName).toBe('SPAN')
    expect(labelSpan.text()).toBe('Slot label')
  })

  test('renders no .it-switch-label when neither label prop nor default slot is provided', () => {
    const wrapper = mountSwitch()

    expect(wrapper.find('.it-switch-label').exists()).toBe(false)
  })

  test('uses a provided id for both the input id and the label for attribute', () => {
    const wrapper = mountSwitch({ id: 'notifications-switch' })

    expect(wrapper.get('input').attributes('id')).toBe('notifications-switch')
    expect(wrapper.attributes('for')).toBe('notifications-switch')
  })

  test('generates a shared non-empty id used by the input and the label for attribute', () => {
    const wrapper = mountSwitch()

    const inputId = wrapper.get('input').attributes('id')
    expect(inputId).toBeTruthy()
    expect(wrapper.attributes('for')).toBe(inputId)
  })

  test.each(SIZES)('applies the size class for %s and no other size', (size) => {
    const wrapper = mountSwitch({ size })

    if (size === 'md') {
      expect(wrapper.classes()).not.toContain('it-switch-md')
    } else {
      expect(wrapper.classes()).toContain(`it-switch-${size}`)
    }
    for (const other of SIZES) {
      if (other !== size) {
        expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-switch-${other}`)
      }
    }
  })

  test('updating size replaces the size class on the root label', async () => {
    const wrapper = mountSwitch({ size: 'md' })

    expect(wrapper.classes()).not.toContain('it-switch-md')

    await wrapper.setProps({ size: 'lg' })

    expect(wrapper.classes()).toContain('it-switch-lg')
    expect(wrapper.classes()).not.toContain('it-switch-md')
    expect(wrapper.classes()).not.toContain('it-switch-sm')

    await wrapper.setProps({ size: 'sm' })

    expect(wrapper.classes()).toContain('it-switch-sm')
    expect(wrapper.classes()).not.toContain('it-switch-md')
    expect(wrapper.classes()).not.toContain('it-switch-lg')

    await wrapper.setProps({ size: 'md' })
    expect(wrapper.classes()).not.toContain('it-switch-md')
    expect(wrapper.classes()).not.toContain('it-switch-sm')
    expect(wrapper.classes()).not.toContain('it-switch-lg')
  })

  test('forwards name, required, invalid and describedby to the inner input', () => {
    const defaults = mountSwitch()
    const configured = mountSwitch({
      name: 'notifications',
      required: true,
      invalid: true,
      describedby: 'notifications-hint',
    })

    expect(defaults.get('input').attributes('name')).toBeUndefined()
    expect(defaults.get('input').attributes('required')).toBeUndefined()
    expect(defaults.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(defaults.get('input').attributes('aria-describedby')).toBeUndefined()

    const input = configured.get('input')
    expect(input.attributes('name')).toBe('notifications')
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe('notifications-hint')
  })

  test('required and invalid render their boolean attributes only when true', () => {
    const off = mountSwitch({ required: false, invalid: false })
    const on = mountSwitch({ required: true, invalid: true })

    expect(off.get('input').attributes('required')).toBeUndefined()
    expect(off.get('input').attributes('aria-invalid')).toBeUndefined()
    expect(on.get('input').attributes('required')).toBeDefined()
    expect(on.get('input').attributes('aria-invalid')).toBe('true')
  })

  test('renders an incoming modelValue of true as checked', () => {
    const wrapper = mountSwitch({ modelValue: true })

    expect((wrapper.get('input').element as HTMLInputElement).checked).toBe(true)
  })

  test('emits update:modelValue with true when toggled on', async () => {
    const wrapper = mountSwitch({ modelValue: false })

    await wrapper.get('input').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  test('emits update:modelValue with false when toggled off', async () => {
    const wrapper = mountSwitch({ modelValue: true })

    await wrapper.get('input').setValue(false)

    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })

  test('passes disabled through to the input only when true', () => {
    const byDefault = mountSwitch()
    const off = mountSwitch({ disabled: false })
    const on = mountSwitch({ disabled: true })

    expect(byDefault.get('input').attributes('disabled')).toBeUndefined()
    expect(off.get('input').attributes('disabled')).toBeUndefined()
    expect(on.get('input').attributes('disabled')).toBeDefined()
    expect(byDefault.attributes('disabled')).toBeUndefined()
    expect(off.attributes('disabled')).toBeUndefined()
    expect(on.attributes('disabled')).toBeUndefined()
  })

  test('emits nothing on mount and no update:modelValue on mount', () => {
    const defaultWrapper = mountSwitch()
    const checkedWrapper = mountSwitch({ modelValue: true })

    expect(defaultWrapper.emitted()).toEqual({})
    expect(defaultWrapper.emitted('update:modelValue')).toBeUndefined()
    expect(checkedWrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
