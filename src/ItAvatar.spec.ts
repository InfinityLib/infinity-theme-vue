import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { h } from 'vue'

import ItAvatar from './ItAvatar.vue'

const SIZES = ['sm', 'md', 'lg'] as const
const SHAPES = ['circle', 'square'] as const

type AvatarSize = (typeof SIZES)[number]
type AvatarShape = (typeof SHAPES)[number]

type AvatarProps = {
  src?: string
  alt?: string
  name?: string
  size?: AvatarSize
  shape?: AvatarShape
}

function mountAvatar(props: AvatarProps = {}, attrs?: Record<string, string>) {
  return mount(ItAvatar, { props, attrs })
}

function mountAvatarWithSlot(props: AvatarProps = {}, slotContent = '∞') {
  return mount(ItAvatar, {
    props,
    slots: {
      default: () => h('span', { class: 'avatar-slot' }, slotContent),
    },
  })
}

function expectOnlySizeClass(wrapper: ReturnType<typeof mountAvatar>, size: AvatarSize) {
  expect(wrapper.classes()).toContain(`it-avatar-${size}`)
  for (const other of SIZES) {
    if (other !== size) {
      expect(wrapper.classes(), `size ${size} vs ${other}`).not.toContain(`it-avatar-${other}`)
    }
  }
}

function expectOnlyShapeClass(wrapper: ReturnType<typeof mountAvatar>, shape: AvatarShape) {
  expect(wrapper.classes()).toContain(`it-avatar-${shape}`)
  for (const other of SHAPES) {
    if (other !== shape) {
      expect(wrapper.classes(), `shape ${shape} vs ${other}`).not.toContain(`it-avatar-${other}`)
    }
  }
}

describe('ItAvatar', () => {
  test('renders a decorative span with default classes when src is omitted', () => {
    const wrapper = mountAvatar()

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('it-avatar')
    expectOnlySizeClass(wrapper, 'md')
    expectOnlyShapeClass(wrapper, 'circle')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.text()).toBe('')
  })

  test('renders a native img with default classes when src is non-empty', () => {
    const wrapper = mountAvatar({ src: '/avatar.png' })

    expect(wrapper.element.tagName).toBe('IMG')
    expect(wrapper.classes()).toContain('it-avatar')
    expectOnlySizeClass(wrapper, 'md')
    expectOnlyShapeClass(wrapper, 'circle')
    expect(wrapper.attributes('src')).toBe('/avatar.png')
  })

  test('renders the span fallback when src is an empty string', () => {
    const wrapper = mountAvatar({ src: '', name: 'Ada Lovelace' })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('it-avatar')
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.text()).toBe('AL')
  })

  test.each(SIZES)('applies only it-avatar-%s for size %s', (size) => {
    const wrapper = mountAvatar({ size })

    expect(wrapper.classes()).toContain('it-avatar')
    expectOnlySizeClass(wrapper, size)
  })

  test.each(SHAPES)('applies only it-avatar-%s for shape %s', (shape) => {
    const wrapper = mountAvatar({ shape })

    expect(wrapper.classes()).toContain('it-avatar')
    expectOnlyShapeClass(wrapper, shape)
  })

  test('updating size with setProps replaces the size class', async () => {
    const wrapper = mountAvatar({ src: '/avatar.png', size: 'sm' })

    expectOnlySizeClass(wrapper, 'sm')

    await wrapper.setProps({ size: 'lg' })
    expectOnlySizeClass(wrapper, 'lg')

    await wrapper.setProps({ size: 'md' })
    expectOnlySizeClass(wrapper, 'md')
  })

  test('updating shape with setProps replaces the shape class', async () => {
    const wrapper = mountAvatar({ shape: 'square' })

    expectOnlyShapeClass(wrapper, 'square')

    await wrapper.setProps({ shape: 'circle' })
    expectOnlyShapeClass(wrapper, 'circle')

    await wrapper.setProps({ shape: 'square' })
    expectOnlyShapeClass(wrapper, 'square')
  })

  test('image mode sets alt to the empty string when neither alt nor name is provided', () => {
    const wrapper = mountAvatar({ src: '/avatar.png' })

    expect(wrapper.element.hasAttribute('alt')).toBe(true)
    expect(wrapper.attributes('alt')).toBe('')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  test('image mode uses the explicit alt prop and adds no ARIA attributes', () => {
    const wrapper = mountAvatar({
      src: '/avatar.png',
      alt: 'Portrait of Ada',
      name: 'Ada Lovelace',
    })

    expect(wrapper.attributes('alt')).toBe('Portrait of Ada')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  test('image mode falls back from alt to name', () => {
    const wrapper = mountAvatar({ src: '/avatar.png', name: 'Ada Lovelace' })

    expect(wrapper.attributes('alt')).toBe('Ada Lovelace')
  })

  test('an explicit empty alt stays empty in image mode even when name is set', () => {
    const wrapper = mountAvatar({ src: '/avatar.png', alt: '', name: 'Ada Lovelace' })

    expect(wrapper.element.hasAttribute('alt')).toBe(true)
    expect(wrapper.attributes('alt')).toBe('')
  })

  test('does not render the default slot content in image mode', () => {
    const wrapper = mountAvatarWithSlot({ src: '/avatar.png', name: 'Ada Lovelace' }, '∞')

    expect(wrapper.find('.avatar-slot').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
    expect(wrapper.html()).not.toContain('∞')
  })

  test('fallback span uses name as accessible label and renders initials', () => {
    const wrapper = mountAvatar({ name: 'Ada Lovelace' })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.text()).toBe('AL')
  })

  test('fallback span uses alt as accessible label and leaves initials empty without name', () => {
    const wrapper = mountAvatar({ alt: 'Profile picture' })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Profile picture')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.text()).toBe('')
  })

  test('fallback span prefers alt as accessible label while initials still come from name', () => {
    const wrapper = mountAvatar({ alt: 'Profile picture', name: 'Ada Lovelace' })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Profile picture')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
    expect(wrapper.text()).toBe('AL')
  })

  test('fallback span is hidden from assistive tech with an explicit empty alt even when name is set', () => {
    const wrapper = mountAvatar({ alt: '', name: 'Ada Lovelace' })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-label')).toBeUndefined()
    expect(wrapper.text()).toBe('AL')
  })

  test.each([
    { name: 'Ada Lovelace', initials: 'AL' },
    { name: 'Grace Brewster Hopper', initials: 'GH' },
    { name: 'Ada', initials: 'A' },
    { name: 'a', initials: 'A' },
    { name: 'X', initials: 'X' },
    { name: 'ada lovelace', initials: 'AL' },
    { name: 'ada B. lovelace', initials: 'AL' },
    { name: 'Ada lovelace', initials: 'AL' },
    { name: 'ada Lovelace', initials: 'AL' },
    { name: '  Ada   Lovelace  ', initials: 'AL' },
    { name: '  ada   lovelace  ', initials: 'AL' },
  ])('renders initials $initials for name "$name"', ({ name, initials }) => {
    const wrapper = mountAvatar({ name })

    expect(wrapper.text()).toBe(initials)
  })

  test('renders no initials when name is omitted and no label is provided', () => {
    const wrapper = mountAvatar()

    expect(wrapper.text()).toBe('')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })

  test('default slot replaces initials in fallback mode and keeps the accessible name', () => {
    const wrapper = mountAvatarWithSlot({ name: 'Ada Lovelace' }, '∞')

    expect(wrapper.get('.avatar-slot').text()).toBe('∞')
    expect(wrapper.text()).toBe('∞')
    expect(wrapper.text()).not.toContain('AL')
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Ada Lovelace')
  })

  test('passes attributes through to the fallback span', () => {
    const wrapper = mountAvatar(
      { name: 'Ada Lovelace' },
      { id: 'avatar-1', class: 'custom-avatar' },
    )

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.attributes('id')).toBe('avatar-1')
    expect(wrapper.classes()).toContain('it-avatar')
    expect(wrapper.classes()).toContain('custom-avatar')
    expect(wrapper.attributes('role')).toBe('img')
  })

  test('passes attributes through to the image root', () => {
    const wrapper = mountAvatar(
      { src: '/avatar.png' },
      { id: 'avatar-2', class: 'custom-avatar' },
    )

    expect(wrapper.element.tagName).toBe('IMG')
    expect(wrapper.attributes('id')).toBe('avatar-2')
    expect(wrapper.classes()).toContain('it-avatar')
    expect(wrapper.classes()).toContain('custom-avatar')
    expect(wrapper.attributes('src')).toBe('/avatar.png')
  })

  test('emits nothing on mount and no update:modelValue on prop changes', async () => {
    const wrapper = mountAvatar({ name: 'Ada Lovelace' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({
      src: '/avatar.png',
      alt: 'Portrait',
      name: 'Grace Hopper',
      size: 'lg',
      shape: 'square',
    })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
