import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { h } from 'vue'

import ItField from './ItField.vue'

type FieldProps = {
  label: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  optional?: boolean
}

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function mountField(
  props: Pick<FieldProps, 'label'> & Partial<FieldProps> = { label: 'Email' },
  attrs?: Record<string, string>,
) {
  return mount(ItField, {
    props,
    attrs,
    slots: {
      default: () => h('input', { id: 'mounted-control', type: 'text' }),
    },
  })
}

function mountFieldWithHintSlot(props: Partial<FieldProps> = {}) {
  const wrapper = mount(ItField, {
    props: { label: 'Email', htmlFor: 'email-input', ...props },
    slots: {
      default: () => h('input', { id: 'email-input', type: 'text' }),
      hint: () => h('span', { class: 'mounted-hint' }, 'Optional hint text'),
    },
  })
  return wrapper
}

type FieldSlotProps = {
  controlId: string
  describedby?: string
  invalid: boolean
  required: boolean
}

function mountFieldWithScopedSlot(
  props: Pick<FieldProps, 'label'> & Partial<FieldProps> = { label: 'Email' },
  attrs?: Record<string, string>,
) {
  let captured: FieldSlotProps | undefined
  const wrapper = mount(ItField, {
    props,
    attrs,
    slots: {
      default: (slotProps: FieldSlotProps) => {
        captured = slotProps
        return h('input', {
          id: slotProps.controlId,
          type: 'text',
          'data-describedby': slotProps.describedby ?? 'none',
          'data-invalid': String(slotProps.invalid),
          'data-required': String(slotProps.required),
        })
      },
    },
  })
  return {
    wrapper,
    slotProps: () => {
      if (!captured) {
        throw new Error('Default slot was not rendered')
      }
      return captured
    },
  }
}

function documentOrderFollows(first: Element, second: Element): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

describe('ItField', () => {
  test('renders a field wrapper with the it-field class', () => {
    const wrapper = mountField()

    expect(wrapper.classes()).toContain('it-field')
  })

  test('renders a label element with for and it-field-label when htmlFor is given', () => {
    const wrapper = mountField({ label: 'Email', htmlFor: 'email-input' })

    const labelNode = wrapper.get('label')
    expect(labelNode.classes()).toContain('it-field-label')
    expect(labelNode.attributes('for')).toBe('email-input')
    expect(labelNode.text()).toContain('Email')
  })

  test('renders a span with it-field-label and no label element without htmlFor', () => {
    const wrapper = mountField({ label: 'Email' })

    expect(wrapper.find('label').exists()).toBe(false)

    const labelNode = wrapper.get('span.it-field-label')
    expect(labelNode.classes()).toContain('it-field-label')
    expect(labelNode.text()).toContain('Email')
  })

  test('renders the control from the default slot', () => {
    const wrapper = mountField()

    const control = wrapper.find('input#mounted-control')
    expect(control.exists()).toBe(true)
    expect(control.attributes('type')).toBe('text')
  })

  test('renders the hint slot inside the heading row, after the label', () => {
    const wrapper = mountFieldWithHintSlot()

    const heading = wrapper.get('.it-field-heading')
    expect(normalize(heading.text())).toContain('Optional hint text')

    const labelEl = wrapper.get('.it-field-label').element
    const hintEl = wrapper.get('.mounted-hint').element
    expect(heading.element.contains(hintEl)).toBe(true)
    expect(documentOrderFollows(labelEl, hintEl)).toBe(true)
  })

  test('does not render the removed help slot', () => {
    const wrapper = mount(ItField, {
      props: { label: 'Email', htmlFor: 'email-input' },
      slots: {
        default: () => h('input', { id: 'email-input', type: 'text' }),
        help: () => h('span', { class: 'legacy-help' }, 'Legacy help'),
      },
    })

    expect(wrapper.find('.legacy-help').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Legacy help')
  })

  test('renders the error as an alert paragraph with the htmlFor-based id', () => {
    const wrapper = mountField({ label: 'Email', htmlFor: 'email-input', error: 'Enter a valid email' })

    const alert = wrapper.get('[role="alert"]')
    expect(alert.element.tagName).toBe('P')
    expect(alert.classes()).toContain('it-field-error')
    expect(alert.attributes('id')).toBe('email-input-error')
    expect(alert.text()).toBe('Enter a valid email')
  })

  test('renders only the hint paragraph with the htmlFor-based id when no error is given', () => {
    const wrapper = mountField({ label: 'Email', htmlFor: 'email-input', hint: 'We never share it' })

    const hint = wrapper.get('p.it-field-hint')
    expect(hint.text()).toBe('We never share it')
    expect(hint.attributes('id')).toBe('email-input-hint')
    expect(hint.attributes('role')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  test('the error wins over the hint when both are given', () => {
    const wrapper = mountField({
      label: 'Email',
      htmlFor: 'email-input',
      hint: 'We never share it',
      error: 'Enter a valid email',
    })

    expect(wrapper.get('[role="alert"]').classes()).toContain('it-field-error')
    expect(wrapper.find('.it-field-hint').exists()).toBe(false)
    expect(wrapper.text()).toContain('Enter a valid email')
    expect(wrapper.text()).not.toContain('We never share it')
  })

  test('renders the error with a generated control id when no htmlFor is given', () => {
    const { wrapper, slotProps } = mountFieldWithScopedSlot({ label: 'Email', error: 'Enter a valid email' })

    const controlId = slotProps().controlId
    expect(controlId).toBeTruthy()
    const alert = wrapper.get('[role="alert"]')
    expect(alert.classes()).toContain('it-field-error')
    expect(alert.attributes('id')).toBe(`${controlId}-error`)
    expect(alert.text()).toBe('Enter a valid email')
  })

  test('renders no markers inside the heading by default', () => {
    const wrapper = mountField()

    const heading = wrapper.get('.it-field-heading')
    expect(heading.find('.it-field-marker').exists()).toBe(false)
    expect(heading.find('.it-field-marker-required').exists()).toBe(false)
    expect(heading.find('.it-field-marker-optional').exists()).toBe(false)
  })

  test('renders only the required marker when required is true', () => {
    const wrapper = mountField({ label: 'Email', required: true })

    const heading = wrapper.get('.it-field-heading')
    const markers = heading.findAll('.it-field-marker')
    expect(markers).toHaveLength(1)

    const marker = heading.get('.it-field-marker-required')
    expect(marker.element.tagName).toBe('SPAN')
    expect(marker.classes()).toContain('it-field-marker')
    expect(marker.classes()).toContain('it-field-marker-required')
    expect(marker.attributes('aria-hidden')).toBe('true')
    expect(marker.text()).toBe('Required')
    expect(heading.find('.it-field-marker-optional').exists()).toBe(false)
  })

  test('renders only the optional marker when optional is true', () => {
    const wrapper = mountField({ label: 'Email', optional: true })

    const heading = wrapper.get('.it-field-heading')
    const markers = heading.findAll('.it-field-marker')
    expect(markers).toHaveLength(1)

    const marker = heading.get('.it-field-marker-optional')
    expect(marker.element.tagName).toBe('SPAN')
    expect(marker.classes()).toContain('it-field-marker')
    expect(marker.classes()).toContain('it-field-marker-optional')
    expect(marker.attributes('aria-hidden')).toBe('true')
    expect(marker.text()).toBe('Optional')
    expect(heading.find('.it-field-marker-required').exists()).toBe(false)
  })

  test('renders only the required marker when both required and optional are true', () => {
    const wrapper = mountField({ label: 'Email', required: true, optional: true })

    const heading = wrapper.get('.it-field-heading')
    expect(heading.findAll('.it-field-marker')).toHaveLength(1)
    expect(heading.get('.it-field-marker-required').text()).toBe('Required')
    expect(heading.find('.it-field-marker-optional').exists()).toBe(false)
  })

  test('updates the required and optional markers when props change', async () => {
    const wrapper = mountField({ label: 'Email' })

    await wrapper.setProps({ required: true })
    expect(wrapper.get('.it-field-heading').findAll('.it-field-marker')).toHaveLength(1)
    expect(wrapper.get('.it-field-marker-required').text()).toBe('Required')
    expect(wrapper.find('.it-field-marker-optional').exists()).toBe(false)

    await wrapper.setProps({ required: false, optional: true })
    expect(wrapper.get('.it-field-heading').findAll('.it-field-marker')).toHaveLength(1)
    expect(wrapper.find('.it-field-marker-required').exists()).toBe(false)
    expect(wrapper.get('.it-field-marker-optional').text()).toBe('Optional')

    await wrapper.setProps({ required: true })
    expect(wrapper.get('.it-field-heading').findAll('.it-field-marker')).toHaveLength(1)
    expect(wrapper.get('.it-field-marker-required').text()).toBe('Required')
    expect(wrapper.find('.it-field-marker-optional').exists()).toBe(false)

    await wrapper.setProps({ required: false, optional: false })
    expect(wrapper.find('.it-field-marker').exists()).toBe(false)
  })

  test('places the marker inside the heading without changing the label text', () => {
    const wrapper = mountField({ label: 'Email address', htmlFor: 'email-input', required: true })

    const heading = wrapper.get('.it-field-heading')
    const labelNode = wrapper.get('label.it-field-label')
    const marker = heading.get('.it-field-marker-required')

    expect(labelNode.text()).toBe('Email address')
    expect(heading.element.contains(labelNode.element)).toBe(true)
    expect(heading.element.contains(marker.element)).toBe(true)
    expect(normalize(labelNode.text())).toBe('Email address')
  })

  test('renders the hint slot alongside a marker inside the heading', () => {
    const wrapper = mountFieldWithHintSlot({ label: 'Email', required: true })

    const heading = wrapper.get('.it-field-heading')
    const marker = heading.get('.it-field-marker-required')
    const hintEl = wrapper.get('.mounted-hint')

    expect(marker.text()).toBe('Required')
    expect(marker.attributes('aria-hidden')).toBe('true')
    expect(heading.element.contains(marker.element)).toBe(true)
    expect(heading.element.contains(hintEl.element)).toBe(true)
    expect(normalize(heading.text())).toContain('Optional hint text')
    expect(heading.find('.it-field-marker-optional').exists()).toBe(false)
  })

  test('provides default slot props derived from htmlFor, hint, error and required', () => {
    const bare = mountFieldWithScopedSlot({ label: 'Email', htmlFor: 'email-input' })
    expect(bare.slotProps()).toMatchObject({
      controlId: 'email-input',
      describedby: undefined,
      invalid: false,
      required: false,
    })
    expect(bare.wrapper.get('input').attributes('id')).toBe('email-input')

    const withHint = mountFieldWithScopedSlot({
      label: 'Email',
      htmlFor: 'email-input',
      hint: 'We never share it',
      required: true,
    })
    expect(withHint.slotProps()).toMatchObject({
      controlId: 'email-input',
      describedby: 'email-input-hint',
      invalid: false,
      required: true,
    })
    expect(withHint.wrapper.get('.it-field-hint').attributes('id')).toBe('email-input-hint')

    const withError = mountFieldWithScopedSlot({
      label: 'Email',
      htmlFor: 'email-input',
      hint: 'We never share it',
      error: 'Enter a valid email',
    })
    expect(withError.slotProps()).toMatchObject({
      controlId: 'email-input',
      describedby: 'email-input-error',
      invalid: true,
      required: false,
    })
    expect(withError.wrapper.get('[role="alert"]').attributes('id')).toBe('email-input-error')
    expect(withError.wrapper.find('.it-field-hint').exists()).toBe(false)
  })

  test('provides a generated non-empty controlId when htmlFor is omitted', () => {
    const bare = mountFieldWithScopedSlot({ label: 'Email' })
    expect(bare.slotProps().controlId).toBeTruthy()
    expect(bare.slotProps().describedby).toBeUndefined()
    expect(bare.wrapper.get('input').attributes('id')).toBe(bare.slotProps().controlId)

    const withHint = mountFieldWithScopedSlot({ label: 'Email', hint: 'We never share it' })
    expect(withHint.wrapper.get('.it-field-hint').attributes('id')).toBe(
      `${withHint.slotProps().controlId}-hint`,
    )
    expect(withHint.slotProps().describedby).toBe(`${withHint.slotProps().controlId}-hint`)

    const withError = mountFieldWithScopedSlot({ label: 'Email', error: 'Enter a valid email' })
    expect(withError.wrapper.get('[role="alert"]').attributes('id')).toBe(
      `${withError.slotProps().controlId}-error`,
    )
    expect(withError.slotProps().describedby).toBe(`${withError.slotProps().controlId}-error`)
    expect(withError.slotProps().invalid).toBe(true)
  })

  test('keeps error rendering unchanged when a marker is present', () => {
    const wrapper = mountField({
      label: 'Email',
      htmlFor: 'email-input',
      required: true,
      error: 'Enter a valid email',
    })

    const alert = wrapper.get('[role="alert"]')
    expect(alert.element.tagName).toBe('P')
    expect(alert.classes()).toContain('it-field-error')
    expect(alert.attributes('id')).toBe('email-input-error')
    expect(alert.text()).toBe('Enter a valid email')
    expect(wrapper.find('.it-field-hint').exists()).toBe(false)
  })

  test('keeps hint rendering unchanged when a marker is present', () => {
    const wrapper = mountField({
      label: 'Email',
      htmlFor: 'email-input',
      optional: true,
      hint: 'We never share it',
    })

    const hint = wrapper.get('p.it-field-hint')
    expect(hint.text()).toBe('We never share it')
    expect(hint.attributes('role')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  test('passes normal attributes through to the root when a marker is present', () => {
    const wrapper = mountField(
      { label: 'Email', required: true },
      { id: 'field-root', class: 'custom-field', 'data-testid': 'email-field' },
    )

    expect(wrapper.attributes('id')).toBe('field-root')
    expect(wrapper.attributes('data-testid')).toBe('email-field')
    expect(wrapper.classes()).toContain('it-field')
    expect(wrapper.classes()).toContain('custom-field')
  })

  test('scoped slot receives describedby and booleans for hint-only, error-only and undefined cases', () => {
    const hintWithFor = mountFieldWithScopedSlot({
      label: 'Email',
      htmlFor: 'email-input',
      hint: 'We never share it',
    })
    expect(hintWithFor.slotProps()).toMatchObject({
      controlId: 'email-input',
      describedby: 'email-input-hint',
      invalid: false,
      required: false,
    })

    const hintWithoutFor = mountFieldWithScopedSlot({
      label: 'Email',
      hint: 'We never share it',
    })
    const hintGeneratedId = hintWithoutFor.slotProps().controlId
    expect(hintGeneratedId).toBeTruthy()
    expect(hintWithoutFor.slotProps()).toMatchObject({
      controlId: hintGeneratedId,
      describedby: `${hintGeneratedId}-hint`,
      invalid: false,
      required: false,
    })

    const errorWithFor = mountFieldWithScopedSlot({
      label: 'Email',
      htmlFor: 'email-input',
      error: 'Enter a valid email',
      required: true,
    })
    expect(errorWithFor.slotProps()).toMatchObject({
      controlId: 'email-input',
      describedby: 'email-input-error',
      invalid: true,
      required: true,
    })

    const errorWithoutFor = mountFieldWithScopedSlot({
      label: 'Email',
      error: 'Enter a valid email',
    })
    const errorGeneratedId = errorWithoutFor.slotProps().controlId
    expect(errorGeneratedId).toBeTruthy()
    expect(errorWithoutFor.slotProps()).toMatchObject({
      controlId: errorGeneratedId,
      describedby: `${errorGeneratedId}-error`,
      invalid: true,
      required: false,
    })

    const bareWithoutFor = mountFieldWithScopedSlot({ label: 'Email' })
    const bareGeneratedId = bareWithoutFor.slotProps().controlId
    expect(bareGeneratedId).toBeTruthy()
    expect(bareWithoutFor.slotProps()).toMatchObject({
      controlId: bareGeneratedId,
      describedby: undefined,
      invalid: false,
      required: false,
    })
  })

  test('emits nothing on mount and no update:modelValue on prop changes alone', async () => {
    const wrapper = mountField({ label: 'Email' })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ label: 'Work email', required: true, optional: true })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ required: false, optional: false })

    expect(wrapper.emitted()).toEqual({})
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
