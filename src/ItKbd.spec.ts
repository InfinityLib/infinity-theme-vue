import { mount } from '@vue/test-utils'
import { h, type VNode } from 'vue'
import { describe, expect, test } from 'vitest'

import ItKbd from './ItKbd.vue'

const SIZES = ['sm', 'md', 'lg'] as const

type KbdProps = {
  size?: (typeof SIZES)[number]
}

function mountKbd(props: KbdProps = {}, slot: string | VNode = 'Ctrl') {
  return mount(ItKbd, {
    props,
    slots: { default: () => slot },
  })
}

describe('ItKbd', () => {
  test('renders a native kbd with the default classes: it-kbd and it-kbd-md', () => {
    const wrapper = mountKbd()

    expect(wrapper.element.tagName).toBe('KBD')
    expect(wrapper.classes()).toContain('it-kbd')
    expect(wrapper.classes()).toContain('it-kbd-md')
    expect(wrapper.classes()).not.toContain('it-kbd-sm')
    expect(wrapper.classes()).not.toContain('it-kbd-lg')
  })

  test.each(SIZES)('applies the size class for %s and no other size', (size) => {
    const wrapper = mountKbd({ size })

    expect(wrapper.classes()).toContain(`it-kbd-${size}`)
    for (const other of SIZES) {
      if (other !== size) {
        expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-kbd-${other}`)
      }
    }
  })

  test('updating size with setProps replaces the size class', async () => {
    const wrapper = mountKbd({ size: 'sm' })

    expect(wrapper.classes()).toContain('it-kbd-sm')

    await wrapper.setProps({ size: 'lg' })

    expect(wrapper.classes()).toContain('it-kbd-lg')
    expect(wrapper.classes()).not.toContain('it-kbd-sm')
    for (const other of SIZES) {
      if (other !== 'lg') {
        expect(wrapper.classes(), `updated size vs ${other}`).not.toContain(`it-kbd-${other}`)
      }
    }
  })

  test('renders plain text slot content inside the root kbd', () => {
    const wrapper = mountKbd({}, 'Ctrl')

    expect(wrapper.get('kbd.it-kbd').text()).toContain('Ctrl')
  })

  test('preserves nested markup in the default slot inside the root kbd', () => {
    const wrapper = mountKbd({}, h('span', 'K'))

    const span = wrapper.get('kbd.it-kbd > span')
    expect(span.text()).toBe('K')
  })

  test('passes normal attributes such as id and an extra class through to the root kbd', () => {
    const wrapper = mount(ItKbd, {
      props: {} as KbdProps,
      attrs: { id: 'kbd-1', class: 'custom-kbd' },
      slots: { default: 'Ctrl' },
    })

    expect(wrapper.element.tagName).toBe('KBD')
    expect(wrapper.attributes('id')).toBe('kbd-1')
    expect(wrapper.classes()).toContain('it-kbd')
    expect(wrapper.classes()).toContain('custom-kbd')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountKbd()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ size: 'sm' })
    await wrapper.setProps({ size: 'lg' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
