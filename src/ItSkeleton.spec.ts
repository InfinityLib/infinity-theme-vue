import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItSkeleton from './ItSkeleton.vue'

type SkeletonProps = {
  width?: string | number
  height?: string | number
  circle?: boolean
  animated?: boolean
  block?: boolean
}

function mountSkeleton(props: SkeletonProps = {}) {
  return mount(ItSkeleton, { props })
}

function inlineSize(wrapper: ReturnType<typeof mountSkeleton>) {
  return (wrapper.element as HTMLElement).style.getPropertyValue('--it-skeleton-inline-size').trim()
}

function blockSize(wrapper: ReturnType<typeof mountSkeleton>) {
  return (wrapper.element as HTMLElement).style.getPropertyValue('--it-skeleton-block-size').trim()
}

describe('ItSkeleton', () => {
  test('renders a native span.it-skeleton with aria-hidden="true" and no text content', () => {
    const wrapper = mountSkeleton()

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('it-skeleton')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.text()).toBe('')
  })

  test('does not apply the circle class by default and only when circle is true', () => {
    const byDefault = mountSkeleton()
    const off = mountSkeleton({ circle: false })
    const on = mountSkeleton({ circle: true })

    expect(byDefault.classes()).not.toContain('it-skeleton-circle')
    expect(off.classes()).not.toContain('it-skeleton-circle')
    expect(on.classes()).toContain('it-skeleton-circle')
  })

  test('updating circle with setProps adds and removes it-skeleton-circle', async () => {
    const wrapper = mountSkeleton({ circle: false })

    expect(wrapper.classes()).not.toContain('it-skeleton-circle')

    await wrapper.setProps({ circle: true })
    expect(wrapper.classes()).toContain('it-skeleton-circle')

    await wrapper.setProps({ circle: false })
    expect(wrapper.classes()).not.toContain('it-skeleton-circle')
  })

  test('does not apply the static class by default or when animated is true, and applies it when animated is false', () => {
    const byDefault = mountSkeleton()
    const on = mountSkeleton({ animated: true })
    const off = mountSkeleton({ animated: false })

    expect(byDefault.classes()).not.toContain('it-skeleton-static')
    expect(on.classes()).not.toContain('it-skeleton-static')
    expect(off.classes()).toContain('it-skeleton-static')
  })

  test('updating animated with setProps adds and removes it-skeleton-static', async () => {
    const wrapper = mountSkeleton({ animated: true })

    expect(wrapper.classes()).not.toContain('it-skeleton-static')

    await wrapper.setProps({ animated: false })
    expect(wrapper.classes()).toContain('it-skeleton-static')

    await wrapper.setProps({ animated: true })
    expect(wrapper.classes()).not.toContain('it-skeleton-static')
  })

  test('does not apply the block class by default and only when block is true', () => {
    const byDefault = mountSkeleton()
    const off = mountSkeleton({ block: false })
    const on = mountSkeleton({ block: true })

    expect(byDefault.classes()).not.toContain('it-skeleton-block')
    expect(off.classes()).not.toContain('it-skeleton-block')
    expect(on.classes()).toContain('it-skeleton-block')
  })

  test('updating block with setProps adds and removes it-skeleton-block', async () => {
    const wrapper = mountSkeleton({ block: false })

    expect(wrapper.classes()).not.toContain('it-skeleton-block')

    await wrapper.setProps({ block: true })
    expect(wrapper.classes()).toContain('it-skeleton-block')

    await wrapper.setProps({ block: false })
    expect(wrapper.classes()).not.toContain('it-skeleton-block')
  })

  test('leaves both size custom properties empty when width and height are omitted', () => {
    const wrapper = mountSkeleton()

    expect(inlineSize(wrapper)).toBe('')
    expect(blockSize(wrapper)).toBe('')
  })

  test('maps string width and height values to the size custom properties as given', () => {
    const percent = mountSkeleton({ width: '70%' })
    expect(inlineSize(percent)).toBe('70%')
    expect(blockSize(percent)).toBe('')
    expect(percent.element.style.getPropertyValue('--it-skeleton-inline-size').trim()).toBe('70%')

    const height = mountSkeleton({ height: '1rem' })
    expect(blockSize(height)).toBe('1rem')
    expect(inlineSize(height)).toBe('')
    expect(height.element.style.getPropertyValue('--it-skeleton-block-size').trim()).toBe('1rem')

    const remWidth = mountSkeleton({ width: '12.5rem' })
    expect(inlineSize(remWidth)).toBe('12.5rem')
    expect(blockSize(remWidth)).toBe('')
  })

  test('converts numeric width and height values to pixels', () => {
    const width = mountSkeleton({ width: 120 })
    expect(inlineSize(width)).toBe('120px')
    expect(blockSize(width)).toBe('')

    const height = mountSkeleton({ height: 16 })
    expect(blockSize(height)).toBe('16px')
    expect(inlineSize(height)).toBe('')

    const zero = mountSkeleton({ width: 0 })
    expect(inlineSize(zero)).toBe('0px')
    expect(blockSize(zero)).toBe('')
  })

  test('updating width and height with setProps updates the size custom properties', async () => {
    const wrapper = mountSkeleton({ width: '70%', height: '1rem' })

    expect(inlineSize(wrapper)).toBe('70%')
    expect(blockSize(wrapper)).toBe('1rem')

    await wrapper.setProps({ width: 120, height: 16 })
    expect(inlineSize(wrapper)).toBe('120px')
    expect(blockSize(wrapper)).toBe('16px')

    await wrapper.setProps({ width: '12.5rem', height: '2rem' })
    expect(inlineSize(wrapper)).toBe('12.5rem')
    expect(blockSize(wrapper)).toBe('2rem')
  })

  test('updating width and height to omitted removes the size custom properties', async () => {
    const wrapper = mountSkeleton({ width: '70%', height: '1rem' })

    expect(inlineSize(wrapper)).toBe('70%')
    expect(blockSize(wrapper)).toBe('1rem')

    await wrapper.setProps({ width: undefined })
    expect(inlineSize(wrapper)).toBe('')
    expect(blockSize(wrapper)).toBe('1rem')

    await wrapper.setProps({ height: undefined })
    expect(inlineSize(wrapper)).toBe('')
    expect(blockSize(wrapper)).toBe('')
  })

  test('passes normal attributes such as id and an extra class through to the root span', () => {
    const wrapper = mount(ItSkeleton, {
      props: {},
      attrs: { id: 'skeleton-1', class: 'custom-skeleton' },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.attributes('id')).toBe('skeleton-1')
    expect(wrapper.classes()).toContain('it-skeleton')
    expect(wrapper.classes()).toContain('custom-skeleton')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountSkeleton()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      width: 120,
      height: '1rem',
      circle: true,
      animated: false,
      block: true,
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
