import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItDots from './ItDots.vue'

const VARIANTS = ['accent', 'neutral', 'success', 'warning', 'danger', 'current'] as const
const SIZES = ['sm', 'md', 'lg'] as const
const SHAPES = ['circle', 'square'] as const
const DIRECTIONS = ['ltr', 'rtl'] as const

type DotsVariant = (typeof VARIANTS)[number]
type DotsSize = (typeof SIZES)[number]
type DotsShape = (typeof SHAPES)[number]
type DotsDirection = (typeof DIRECTIONS)[number]

type DotsProps = {
  label?: string
  count?: number
  variant?: DotsVariant
  size?: DotsSize
  shape?: DotsShape
  direction?: DotsDirection
  fade?: boolean
}

const DIRECTION_STEP_CASES: Array<{
  direction: DotsDirection
  count: number
  steps: string[]
}> = [
  { direction: 'ltr', count: 3, steps: ['2', '1', '0'] },
  { direction: 'rtl', count: 3, steps: ['0', '1', '2'] },
  { direction: 'ltr', count: 5, steps: ['4', '3', '2', '1', '0'] },
  { direction: 'rtl', count: 4, steps: ['0', '1', '2', '3'] },
]

function mountDots(props: DotsProps = {}) {
  return mount(ItDots, { props })
}

function getDots(wrapper: ReturnType<typeof mountDots>) {
  return wrapper.findAll('span.it-dots-dot')
}

function getDotIndexVariables(wrapper: ReturnType<typeof mountDots>) {
  return getDots(wrapper).map((dot) =>
    (dot.element as HTMLElement).style.getPropertyValue('--it-dots-index').trim(),
  )
}

function getDotSteps(wrapper: ReturnType<typeof mountDots>) {
  return getDots(wrapper).map((dot) =>
    (dot.element as HTMLElement).style.getPropertyValue('--it-dots-step').trim(),
  )
}

function expectDotsOnlyCarryStepInlineStyle(wrapper: ReturnType<typeof mountDots>) {
  expect(getDotIndexVariables(wrapper)).toEqual(getDots(wrapper).map(() => ''))
  for (const dot of getDots(wrapper)) {
    const style = dot.attributes('style') ?? ''
    expect(style).not.toContain('--it-dots-index')
    expect(style).toContain('--it-dots-step')
    expect(style.replace(/--it-dots-step:\s*\d+\s*;?/g, '').trim()).toBe('')
  }
}

describe('ItDots', () => {
  test('renders a native span with no text content and the default classes', () => {
    const wrapper = mountDots()

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.text()).toBe('')
    expect(wrapper.classes()).toContain('it-dots')
    expect(wrapper.classes()).toContain('it-dots-accent')
    expect(wrapper.classes()).toContain('it-dots-md')
    expect(wrapper.classes()).toContain('it-dots-circle')
  })

  test('renders three dots with descending steps and no text content by default', () => {
    const wrapper = mountDots()
    const dots = getDots(wrapper)

    expect(dots).toHaveLength(3)
    for (const dot of dots) {
      expect(dot.element.tagName).toBe('SPAN')
      expect(dot.classes()).toContain('it-dots-dot')
      expect(dot.text()).toBe('')
    }
    expect(getDotSteps(wrapper)).toEqual(['2', '1', '0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test.each([
    { count: 2, expected: ['1', '0'] },
    { count: 5, expected: ['4', '3', '2', '1', '0'] },
  ])('renders $count dots with descending steps $expected', ({ count, expected }) => {
    const wrapper = mountDots({ count })

    expect(getDots(wrapper)).toHaveLength(expected.length)
    expect(getDotSteps(wrapper)).toEqual(expected)
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test.each([0, -1, -5])('clamps count %s to a single dot with step 0', (count) => {
    const wrapper = mountDots({ count })

    expect(getDots(wrapper)).toHaveLength(1)
    expect(getDotSteps(wrapper)).toEqual(['0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test('truncates fractional counts', () => {
    const wrapper = mountDots({ count: 2.9 })

    expect(getDots(wrapper)).toHaveLength(2)
    expect(getDotSteps(wrapper)).toEqual(['1', '0'])
  })

  test.each([
    { label: 'NaN', value: Number.NaN },
    { label: 'Infinity', value: Number.POSITIVE_INFINITY },
  ])('falls back to three dots for non-finite count $label', ({ value }) => {
    const wrapper = mountDots({ count: value })

    expect(getDots(wrapper)).toHaveLength(3)
    expect(getDotSteps(wrapper)).toEqual(['2', '1', '0'])
  })

  test('updating count with setProps re-renders the dot list with new count and steps', async () => {
    const wrapper = mountDots({ count: 2 })

    expect(getDotSteps(wrapper)).toEqual(['1', '0'])

    await wrapper.setProps({ count: 5 })
    expect(getDots(wrapper)).toHaveLength(5)
    expect(getDotSteps(wrapper)).toEqual(['4', '3', '2', '1', '0'])

    await wrapper.setProps({ count: 1 })
    expect(getDots(wrapper)).toHaveLength(1)
    expect(getDotSteps(wrapper)).toEqual(['0'])

    await wrapper.setProps({ count: 0 })
    expect(getDots(wrapper)).toHaveLength(1)
    expect(getDotSteps(wrapper)).toEqual(['0'])
  })

  test('applies no variant class other than accent by default', () => {
    const wrapper = mountDots()

    for (const other of VARIANTS) {
      if (other !== 'accent') {
        expect(wrapper.classes(), `default variant vs ${other}`).not.toContain(`it-dots-${other}`)
      }
    }
  })

  test.each(VARIANTS)('applies the variant class for %s and no other variant', (variant) => {
    const wrapper = mountDots({ variant })

    expect(wrapper.classes()).toContain(`it-dots-${variant}`)
    for (const other of VARIANTS) {
      if (other !== variant) {
        expect(wrapper.classes(), `variant ${variant} vs ${other}`).not.toContain(`it-dots-${other}`)
      }
    }
  })

  test('updating variant with setProps replaces the variant class', async () => {
    const wrapper = mountDots({ variant: 'accent' })

    expect(wrapper.classes()).toContain('it-dots-accent')

    await wrapper.setProps({ variant: 'danger' })
    expect(wrapper.classes()).toContain('it-dots-danger')
    expect(wrapper.classes()).not.toContain('it-dots-accent')

    await wrapper.setProps({ variant: 'current' })
    expect(wrapper.classes()).toContain('it-dots-current')
    expect(wrapper.classes()).not.toContain('it-dots-danger')
  })

  test('applies no size class other than md by default', () => {
    const wrapper = mountDots()

    for (const other of SIZES) {
      if (other !== 'md') {
        expect(wrapper.classes(), `default size vs ${other}`).not.toContain(`it-dots-${other}`)
      }
    }
  })

  test.each(SIZES)('applies the size class for %s and no other size', (size) => {
    const wrapper = mountDots({ size })

    expect(wrapper.classes()).toContain(`it-dots-${size}`)
    for (const other of SIZES) {
      if (other !== size) {
        expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-dots-${other}`)
      }
    }
  })

  test('updating size with setProps replaces the size class', async () => {
    const wrapper = mountDots({ size: 'md' })

    expect(wrapper.classes()).toContain('it-dots-md')

    await wrapper.setProps({ size: 'lg' })
    expect(wrapper.classes()).toContain('it-dots-lg')
    expect(wrapper.classes()).not.toContain('it-dots-md')

    await wrapper.setProps({ size: 'sm' })
    expect(wrapper.classes()).toContain('it-dots-sm')
    expect(wrapper.classes()).not.toContain('it-dots-lg')
  })

  test('applies the circle shape class by default and not the square shape class', () => {
    const wrapper = mountDots()

    expect(wrapper.classes()).toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-square')
  })

  test.each(SHAPES)('applies the shape class for %s and no other shape', (shape) => {
    const wrapper = mountDots({ shape })

    expect(wrapper.classes()).toContain(`it-dots-${shape}`)
    for (const other of SHAPES) {
      if (other !== shape) {
        expect(wrapper.classes(), `shape ${shape} vs ${other}`).not.toContain(`it-dots-${other}`)
      }
    }
  })

  test('updating shape with setProps replaces the shape class', async () => {
    const wrapper = mountDots({ shape: 'circle' })

    expect(wrapper.classes()).toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-square')

    await wrapper.setProps({ shape: 'square' })
    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).not.toContain('it-dots-circle')

    await wrapper.setProps({ shape: 'circle' })
    expect(wrapper.classes()).toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-square')
  })

  test('combines shape, size and variant independently', () => {
    const wrapper = mountDots({ shape: 'square', variant: 'danger', size: 'lg' })

    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).toContain('it-dots-danger')
    expect(wrapper.classes()).toContain('it-dots-lg')
    expect(wrapper.classes()).not.toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-accent')
    expect(wrapper.classes()).not.toContain('it-dots-md')
  })

  test('emits no direction class for the default ltr direction', () => {
    const wrapper = mountDots()

    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
  })

  test.each(DIRECTIONS)('emits no direction class for %s direction', (direction) => {
    const wrapper = mountDots({ direction })

    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
  })

  test('updating direction with setProps changes steps and never adds a direction class', async () => {
    const wrapper = mountDots({ direction: 'ltr', count: 3 })

    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
    expect(getDotSteps(wrapper)).toEqual(['2', '1', '0'])

    await wrapper.setProps({ direction: 'rtl' })
    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
    expect(getDotSteps(wrapper)).toEqual(['0', '1', '2'])

    await wrapper.setProps({ direction: 'ltr' })
    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
    expect(getDotSteps(wrapper)).toEqual(['2', '1', '0'])
  })

  test('combines direction independently with variant, size and shape without direction classes', () => {
    const wrapper = mountDots({
      direction: 'rtl',
      variant: 'danger',
      size: 'lg',
      shape: 'square',
    })

    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
    expect(wrapper.classes()).toContain('it-dots-danger')
    expect(wrapper.classes()).toContain('it-dots-lg')
    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).not.toContain('it-dots-accent')
    expect(wrapper.classes()).not.toContain('it-dots-md')
    expect(wrapper.classes()).not.toContain('it-dots-circle')
    expect(getDotSteps(wrapper)).toEqual(['0', '1', '2'])
  })

  test('does not apply the fade class by default', () => {
    const wrapper = mountDots()

    expect(wrapper.classes()).not.toContain('it-dots-fade')
  })

  test('does not apply the fade class when fade is explicitly false', () => {
    const wrapper = mountDots({ fade: false })

    expect(wrapper.classes()).not.toContain('it-dots-fade')
  })

  test('applies the fade class when fade is true alongside the default classes', () => {
    const wrapper = mountDots({ fade: true })

    expect(wrapper.classes()).toContain('it-dots')
    expect(wrapper.classes()).toContain('it-dots-accent')
    expect(wrapper.classes()).toContain('it-dots-md')
    expect(wrapper.classes()).toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-ltr')
    expect(wrapper.classes()).toContain('it-dots-fade')
  })

  test('updating fade with setProps adds and removes the fade class', async () => {
    const wrapper = mountDots({ fade: false })

    expect(wrapper.classes()).not.toContain('it-dots-fade')

    await wrapper.setProps({ fade: true })
    expect(wrapper.classes()).toContain('it-dots-fade')

    await wrapper.setProps({ fade: false })
    expect(wrapper.classes()).not.toContain('it-dots-fade')
  })

  test('combines fade independently with variant, size, shape and direction', () => {
    const wrapper = mountDots({
      fade: true,
      variant: 'danger',
      size: 'lg',
      shape: 'square',
      direction: 'rtl',
    })

    expect(wrapper.classes()).toContain('it-dots-fade')
    expect(wrapper.classes()).toContain('it-dots-danger')
    expect(wrapper.classes()).toContain('it-dots-lg')
    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
    expect(wrapper.classes()).not.toContain('it-dots-accent')
    expect(wrapper.classes()).not.toContain('it-dots-md')
    expect(wrapper.classes()).not.toContain('it-dots-circle')
    expect(wrapper.classes()).not.toContain('it-dots-ltr')
  })

  test('keeps fade independent when other props change with setProps', async () => {
    const wrapper = mountDots({ fade: true })

    expect(wrapper.classes()).toContain('it-dots-fade')

    await wrapper.setProps({ variant: 'warning', size: 'sm', shape: 'square', direction: 'rtl' })
    expect(wrapper.classes()).toContain('it-dots-fade')
    expect(wrapper.classes()).toContain('it-dots-warning')
    expect(wrapper.classes()).toContain('it-dots-sm')
    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')

    await wrapper.setProps({ fade: false })
    expect(wrapper.classes()).not.toContain('it-dots-fade')
    expect(wrapper.classes()).toContain('it-dots-warning')
    expect(wrapper.classes()).toContain('it-dots-sm')
    expect(wrapper.classes()).toContain('it-dots-square')
    expect(wrapper.classes()).not.toContain('it-dots-rtl')
  })

  test('default ltr direction gives descending pulse steps across DOM dots', () => {
    const wrapper = mountDots()

    expect(getDotSteps(wrapper)).toEqual(['2', '1', '0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test.each(DIRECTION_STEP_CASES)(
    'renders pulse steps $steps for $direction direction with count $count and no index variable',
    ({ direction, count, steps }) => {
      const wrapper = mountDots({ direction, count })

      expect(getDotSteps(wrapper)).toEqual(steps)
      expectDotsOnlyCarryStepInlineStyle(wrapper)
    },
  )

  test('updating count and direction with setProps recomputes pulse steps', async () => {
    const wrapper = mountDots({ count: 2 })

    expect(getDotSteps(wrapper)).toEqual(['1', '0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)

    await wrapper.setProps({ count: 4 })
    expect(getDotSteps(wrapper)).toEqual(['3', '2', '1', '0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)

    await wrapper.setProps({ direction: 'rtl' })
    expect(getDotSteps(wrapper)).toEqual(['0', '1', '2', '3'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)

    await wrapper.setProps({ direction: 'ltr' })
    expect(getDotSteps(wrapper)).toEqual(['3', '2', '1', '0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test.each(DIRECTIONS)('a single clamped dot has pulse step 0 in %s direction', (direction) => {
    const wrapper = mountDots({ direction, count: 0 })

    expect(getDots(wrapper)).toHaveLength(1)
    expect(getDotSteps(wrapper)).toEqual(['0'])
    expectDotsOnlyCarryStepInlineStyle(wrapper)
  })

  test('is decorative with aria-hidden="true" when label is omitted', () => {
    const wrapper = mountDots()

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('is decorative with aria-hidden="true" when label is explicitly undefined', () => {
    const wrapper = mountDots({ label: undefined })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('exposes role="status" and renders an sr-only label when label is a non-empty string', () => {
    const wrapper = mountDots({ label: 'Loading' })

    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.get('.it-sr-only').text()).toBe('Loading')
  })

  test('treats an empty label string as decorative', () => {
    const wrapper = mountDots({ label: '' })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('updating label with setProps adds and removes role, aria-hidden and the sr-only child', async () => {
    const wrapper = mountDots()

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)

    await wrapper.setProps({ label: 'Loading' })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.get('.it-sr-only').text()).toBe('Loading')

    await wrapper.setProps({ label: undefined })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.it-sr-only').exists()).toBe(false)
  })

  test('passes normal attributes such as id and an extra class through to the root span', () => {
    const wrapper = mount(ItDots, {
      props: {},
      attrs: { id: 'dots-1', class: 'custom-dots' },
    })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.attributes('id')).toBe('dots-1')
    expect(wrapper.classes()).toContain('it-dots')
    expect(wrapper.classes()).toContain('custom-dots')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountDots()

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      count: 5,
      variant: 'warning',
      size: 'lg',
      shape: 'square',
      direction: 'rtl',
      label: 'Loading',
      fade: true,
    })
    expect(wrapper.classes()).toContain('it-dots-fade')
    await wrapper.setProps({
      count: 2,
      variant: 'neutral',
      size: 'sm',
      shape: 'circle',
      direction: 'ltr',
      label: undefined,
      fade: false,
    })
    expect(wrapper.classes()).not.toContain('it-dots-fade')

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
