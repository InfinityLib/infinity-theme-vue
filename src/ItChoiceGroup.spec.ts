import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'
import { defineComponent, h, nextTick, ref, watch, type PropType } from 'vue'

import ItChoice from './ItChoice.vue'
import ItChoiceGroup from './ItChoiceGroup.vue'

type ChoiceGroupProps = {
  label: string
  name: string
  columns?: number
  rows?: number
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  describedby?: string
  modelValue?: string
  clearable?: boolean
}

type ChoiceChild = {
  value: string
  label: string
  disabled?: boolean
  clearable?: boolean
  required?: boolean
  invalid?: boolean
  describedby?: string
}

const BASE_PROPS: Pick<ChoiceGroupProps, 'label' | 'name'> = {
  label: 'Plan',
  name: 'plan',
}

const DEFAULT_CHOICES: readonly ChoiceChild[] = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
]

function mountChoiceGroup(props: Partial<ChoiceGroupProps> = {}) {
  return mount(ItChoiceGroup, {
    props: { ...BASE_PROPS, ...props },
  })
}

function mountChoiceGroupWithChoices(
  props: Partial<ChoiceGroupProps> = {},
  choices: readonly ChoiceChild[] = DEFAULT_CHOICES,
) {
  return mount(ItChoiceGroup, {
    props: { ...BASE_PROPS, ...props },
    slots: {
      default: () =>
        choices.map((choice) =>
          h(ItChoice, {
            value: choice.value,
            label: choice.label,
            disabled: choice.disabled,
            clearable: choice.clearable,
            required: choice.required,
            invalid: choice.invalid,
            describedby: choice.describedby,
          }),
        ),
    },
  })
}

type DynamicChoice = ChoiceChild & { visible?: boolean }

const DynamicChoiceGroup = defineComponent({
  props: {
    modelValue: { type: String, default: undefined },
    clearable: { type: Boolean, default: false },
    choices: { type: Array as PropType<readonly DynamicChoice[]>, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const model = ref<string | undefined>(props.modelValue)
    watch(
      () => props.modelValue,
      (value) => {
        model.value = value
      },
    )
    return () =>
      h(
        ItChoiceGroup,
        {
          label: BASE_PROPS.label,
          name: BASE_PROPS.name,
          modelValue: model.value,
          clearable: props.clearable,
          'onUpdate:modelValue': (value: string | undefined) => {
            model.value = value
            emit('update:modelValue', value)
          },
        },
        {
          default: () =>
            props.choices
              .filter((choice) => choice.visible !== false)
              .map((choice) =>
                h(ItChoice, {
                  key: choice.value,
                  value: choice.value,
                  label: choice.label,
                  disabled: choice.disabled,
                  clearable: choice.clearable,
                }),
              ),
        },
      )
  },
})

function getColumnsVar(wrapper: ReturnType<typeof mountChoiceGroup>) {
  return (wrapper.element as HTMLElement).style
    .getPropertyValue('--it-choice-group-columns')
    .trim()
}

function getRowsVar(wrapper: ReturnType<typeof mountChoiceGroup>) {
  return (wrapper.element as HTMLElement).style
    .getPropertyValue('--it-choice-group-rows')
    .trim()
}

describe('ItChoiceGroup', () => {
  test('renders a div root with it-choice-group, role radiogroup, and label', () => {
    const wrapper = mountChoiceGroup({ label: 'Delivery plan' })

    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.classes()).toContain('it-choice-group')
    expect(wrapper.attributes('role')).toBe('radiogroup')
    expect(wrapper.attributes('aria-label')).toBe('Delivery plan')
  })

  test('required maps to aria-required on the root only when true', () => {
    const byDefault = mountChoiceGroup()
    const off = mountChoiceGroup({ required: false })
    const on = mountChoiceGroup({ required: true })

    expect(byDefault.attributes('aria-required')).toBeUndefined()
    expect(off.attributes('aria-required')).toBeUndefined()
    expect(on.attributes('aria-required')).toBe('true')
  })

  test('invalid maps to aria-invalid on the root only when true', () => {
    const byDefault = mountChoiceGroup()
    const off = mountChoiceGroup({ invalid: false })
    const on = mountChoiceGroup({ invalid: true })

    expect(byDefault.attributes('aria-invalid')).toBeUndefined()
    expect(off.attributes('aria-invalid')).toBeUndefined()
    expect(on.attributes('aria-invalid')).toBe('true')
  })

  test('describedby maps to aria-describedby on the root when provided and is absent otherwise', () => {
    const withDescribedBy = mountChoiceGroup({ describedby: 'plan-help' })
    const without = mountChoiceGroup()

    expect(withDescribedBy.attributes('aria-describedby')).toBe('plan-help')
    expect(without.attributes('aria-describedby')).toBeUndefined()
  })

  test('updates required, invalid and describedby on the root via setProps', async () => {
    const wrapper = mountChoiceGroup()

    expect(wrapper.attributes('aria-required')).toBeUndefined()
    expect(wrapper.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.attributes('aria-describedby')).toBeUndefined()

    await wrapper.setProps({ required: true, invalid: true, describedby: 'plan-help' })
    expect(wrapper.attributes('aria-required')).toBe('true')
    expect(wrapper.attributes('aria-invalid')).toBe('true')
    expect(wrapper.attributes('aria-describedby')).toBe('plan-help')

    await wrapper.setProps({ required: false, invalid: false, describedby: undefined })
    expect(wrapper.attributes('aria-required')).toBeUndefined()
    expect(wrapper.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.attributes('aria-describedby')).toBeUndefined()
  })

  test('does not apply column modifier classes by default or for columns 1', () => {
    const byDefault = mountChoiceGroup()
    const one = mountChoiceGroup({ columns: 1 })

    for (const wrapper of [byDefault, one]) {
      expect(wrapper.classes()).toContain('it-choice-group')
      expect(wrapper.classes()).not.toContain('it-choice-group-2')
      expect(wrapper.classes()).not.toContain('it-choice-group-4')
    }
  })

  test('applies it-choice-group-2 for columns 2 and not the 4 class', () => {
    const wrapper = mountChoiceGroup({ columns: 2 })

    expect(wrapper.classes()).toContain('it-choice-group-2')
    expect(wrapper.classes()).not.toContain('it-choice-group-4')
  })

  test('applies it-choice-group-4 for columns 4 and not the 2 class', () => {
    const wrapper = mountChoiceGroup({ columns: 4 })

    expect(wrapper.classes()).toContain('it-choice-group-4')
    expect(wrapper.classes()).not.toContain('it-choice-group-2')
  })

  test('replaces the column class when columns changes via setProps', async () => {
    const wrapper = mountChoiceGroup({ columns: 2 })

    expect(wrapper.classes()).toContain('it-choice-group-2')
    expect(wrapper.classes()).not.toContain('it-choice-group-4')

    await wrapper.setProps({ columns: 4 })

    expect(wrapper.classes()).toContain('it-choice-group-4')
    expect(wrapper.classes()).not.toContain('it-choice-group-2')

    await wrapper.setProps({ columns: 1 })

    expect(wrapper.classes()).not.toContain('it-choice-group-2')
    expect(wrapper.classes()).not.toContain('it-choice-group-4')
  })

  test('marks the root and disables every child input when disabled is true', () => {
    const wrapper = mountChoiceGroupWithChoices({ disabled: true })

    expect(wrapper.attributes('aria-disabled')).toBe('true')

    const inputs = wrapper.findAll('input[type="radio"]')
    expect(inputs).toHaveLength(DEFAULT_CHOICES.length)
    for (const input of inputs) {
      expect(input.attributes('disabled')).toBeDefined()
    }
  })

  test('does not mark the root or disable children when disabled is omitted or false', () => {
    const byDefault = mountChoiceGroupWithChoices()
    const off = mountChoiceGroupWithChoices({ disabled: false })

    for (const wrapper of [byDefault, off]) {
      expect(wrapper.attributes('aria-disabled')).toBeUndefined()
      for (const input of wrapper.findAll('input[type="radio"]')) {
        expect(input.attributes('disabled')).toBeUndefined()
      }
    }
  })

  test('a child disabled prop still disables that individual input in an enabled group', () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', disabled: true },
      { value: 'b', label: 'Option B' },
    ])

    expect(wrapper.attributes('aria-disabled')).toBeUndefined()
    expect(wrapper.get('input[value="a"]').attributes('disabled')).toBeDefined()
    expect(wrapper.get('input[value="b"]').attributes('disabled')).toBeUndefined()
  })

  test('group required marks every child radio required while a group without required does not', () => {
    const required = mountChoiceGroupWithChoices({ required: true })
    const notRequired = mountChoiceGroupWithChoices({ required: false })

    for (const input of required.findAll('input[type="radio"]')) {
      expect(input.attributes('required')).toBeDefined()
    }
    for (const input of notRequired.findAll('input[type="radio"]')) {
      expect(input.attributes('required')).toBeUndefined()
    }
  })

  test('a child required prop marks only that input required in a non-required group', () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', required: true },
      { value: 'b', label: 'Option B' },
    ])

    expect(wrapper.attributes('aria-required')).toBeUndefined()
    expect(wrapper.get('input[value="a"]').attributes('required')).toBeDefined()
    expect(wrapper.get('input[value="b"]').attributes('required')).toBeUndefined()
  })

  test('group invalid marks every child radio aria-invalid true while a valid group does not', () => {
    const invalid = mountChoiceGroupWithChoices({ invalid: true })
    const valid = mountChoiceGroupWithChoices({ invalid: false })

    expect(invalid.attributes('aria-invalid')).toBe('true')
    for (const input of invalid.findAll('input[type="radio"]')) {
      expect(input.attributes('aria-invalid')).toBe('true')
    }
    for (const input of valid.findAll('input[type="radio"]')) {
      expect(input.attributes('aria-invalid')).toBeUndefined()
    }
  })

  test('a child invalid prop marks only that input aria-invalid true in a valid group', () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', invalid: true },
      { value: 'b', label: 'Option B' },
    ])

    expect(wrapper.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('input[value="a"]').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('input[value="b"]').attributes('aria-invalid')).toBeUndefined()
  })

  test('group describedby stays on the root and child describedby applies only to its input', () => {
    const wrapper = mountChoiceGroupWithChoices({ describedby: 'plan-help' }, [
      { value: 'a', label: 'Option A', describedby: 'a-help' },
      { value: 'b', label: 'Option B' },
    ])

    expect(wrapper.attributes('aria-describedby')).toBe('plan-help')
    expect(wrapper.get('input[value="a"]').attributes('aria-describedby')).toBe('a-help')
    expect(wrapper.get('input[value="b"]').attributes('aria-describedby')).toBeUndefined()
  })

  test('group describedby alone does not set aria-describedby on child inputs', () => {
    const wrapper = mountChoiceGroupWithChoices({ describedby: 'plan-help' })

    expect(wrapper.attributes('aria-describedby')).toBe('plan-help')
    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect(input.attributes('aria-describedby')).toBeUndefined()
    }
  })

  test('gives every child radio the group name', () => {
    const wrapper = mountChoiceGroupWithChoices()
    const custom = mountChoiceGroupWithChoices({ name: 'delivery' })

    const inputs = wrapper.findAll('input[type="radio"]')
    expect(inputs).toHaveLength(DEFAULT_CHOICES.length)
    for (const input of inputs) {
      expect(input.attributes('name')).toBe('plan')
    }

    for (const input of custom.findAll('input[type="radio"]')) {
      expect(input.attributes('name')).toBe('delivery')
    }
  })

  test('checks the child matching modelValue and leaves the other unchecked', () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' })

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
  })

  test('emits update:modelValue on the group with the child value when a radio changes', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' })

    await wrapper.get('input[value="b"]').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })

  test('moves the checked state when the group modelValue changes via setProps', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' })

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)

    await wrapper.setProps({ modelValue: 'b' })

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
  })

  test('renders the default slot content inside the root div in order', () => {
    const wrapper = mount(ItChoiceGroup, {
      props: BASE_PROPS,
      slots: {
        default: () => [
          h('span', { class: 'slot-first' }, 'First'),
          h('span', { class: 'slot-second' }, 'Second'),
        ],
      },
    })

    const first = wrapper.get('.slot-first')
    const second = wrapper.get('.slot-second')

    expect(wrapper.element.contains(first.element)).toBe(true)
    expect(wrapper.element.contains(second.element)).toBe(true)
    expect(first.text()).toBe('First')
    expect(second.text()).toBe('Second')
    expect(
      first.element.compareDocumentPosition(second.element) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  test('passes id and extra class attributes through to the root div', () => {
    const wrapper = mount(ItChoiceGroup, {
      props: BASE_PROPS,
      attrs: { id: 'plan-group', class: 'extra-group' },
    })

    expect(wrapper.classes()).toContain('it-choice-group')
    expect(wrapper.classes()).toContain('extra-group')
    expect(wrapper.attributes('id')).toBe('plan-group')
  })

  test('emits nothing on mount or on prop changes without user input', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' })

    expect(wrapper.emitted()).toEqual({})

    await wrapper.setProps({ modelValue: 'b' })
    await wrapper.setProps({ columns: 2, name: 'other', disabled: true })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted()).toEqual({})
  })

  test('always sets the columns custom property to the normalized column count', () => {
    const cases: Array<[Partial<ChoiceGroupProps>, string]> = [
      [{}, '1'],
      [{ columns: 1 }, '1'],
      [{ columns: 2 }, '2'],
      [{ columns: 4 }, '4'],
      [{ columns: 3 }, '3'],
      [{ columns: 0 }, '1'],
      [{ columns: -1 }, '1'],
      [{ columns: -5 }, '1'],
      [{ columns: 2.9 }, '2'],
      [{ columns: Number.NaN }, '1'],
      [{ columns: Number.POSITIVE_INFINITY }, '1'],
    ]

    for (const [props, expected] of cases) {
      const wrapper = mountChoiceGroup(props)
      expect(getColumnsVar(wrapper)).toBe(expected)
    }
  })

  test('only applies 2 and 4 column modifier classes while still setting the custom property', () => {
    const two = mountChoiceGroup({ columns: 2 })
    const four = mountChoiceGroup({ columns: 4 })
    const three = mountChoiceGroup({ columns: 3 })

    expect(two.classes()).toContain('it-choice-group-2')
    expect(getColumnsVar(two)).toBe('2')

    expect(four.classes()).toContain('it-choice-group-4')
    expect(getColumnsVar(four)).toBe('4')

    expect(three.classes()).not.toContain('it-choice-group-2')
    expect(three.classes()).not.toContain('it-choice-group-4')
    expect(getColumnsVar(three)).toBe('3')
  })

  test('omits the rows custom property when rows is omitted or undefined', () => {
    const byDefault = mountChoiceGroup()
    const explicit = mountChoiceGroup({ rows: undefined })

    expect(getRowsVar(byDefault)).toBe('')
    expect(getRowsVar(explicit)).toBe('')
  })

  test('sets the rows custom property to the normalized row count', () => {
    const cases: Array<[Partial<ChoiceGroupProps>, string]> = [
      [{ rows: 2 }, '2'],
      [{ rows: 3.9 }, '3'],
      [{ rows: 0 }, '1'],
      [{ rows: -1 }, '1'],
      [{ rows: Number.NaN }, '1'],
      [{ rows: Number.POSITIVE_INFINITY }, '1'],
    ]

    for (const [props, expected] of cases) {
      const wrapper = mountChoiceGroup(props)
      expect(getRowsVar(wrapper)).toBe(expected)
    }
  })

  test('updates columns and rows custom properties via setProps', async () => {
    const wrapper = mountChoiceGroup({ columns: 2, rows: 2 })

    expect(getColumnsVar(wrapper)).toBe('2')
    expect(getRowsVar(wrapper)).toBe('2')
    expect(wrapper.classes()).toContain('it-choice-group-2')

    await wrapper.setProps({ columns: 3 })

    expect(wrapper.classes()).not.toContain('it-choice-group-2')
    expect(getColumnsVar(wrapper)).toBe('3')
    expect(getRowsVar(wrapper)).toBe('2')

    await wrapper.setProps({ rows: 4 })

    expect(getRowsVar(wrapper)).toBe('4')

    await wrapper.setProps({ rows: undefined })

    expect(getRowsVar(wrapper)).toBe('')
  })

  test('combines columns and rows independently', () => {
    const wrapper = mountChoiceGroup({ columns: 3, rows: 2 })

    expect(getColumnsVar(wrapper)).toBe('3')
    expect(getRowsVar(wrapper)).toBe('2')
    expect(wrapper.classes()).not.toContain('it-choice-group-2')
    expect(wrapper.classes()).not.toContain('it-choice-group-4')
  })

  test('selects the first enabled choice and emits it on mount when clearable is false and modelValue is omitted', async () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
  })

  test('selects the first enabled choice when the first child is disabled', async () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', disabled: true },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })

  test('leaves all radios unchecked and emits nothing when every child is disabled and modelValue is omitted', async () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', disabled: true },
      { value: 'b', label: 'Option B', disabled: true },
      { value: 'c', label: 'Option C', disabled: true },
    ])

    await nextTick()

    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('keeps the matching child checked and emits nothing on mount when modelValue matches', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'b' }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('selects and emits the first enabled choice when modelValue matches no child', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'missing' }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
  })

  test('clicking the already checked radio keeps it selected and emits nothing when clearable is false', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    const input = wrapper.get('input[value="a"]')
    expect((input.element as HTMLInputElement).checked).toBe(true)

    await input.trigger('click')

    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('reselects the first enabled choice when modelValue becomes undefined while clearable is false', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'b' }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ modelValue: undefined })
    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
  })

  test('leaves all radios unchecked and emits nothing on mount when clearable is true and modelValue is omitted', async () => {
    const wrapper = mountChoiceGroupWithChoices({ clearable: true }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('clicking the checked radio emits undefined when clearable is true', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a', clearable: true }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    const input = wrapper.get('input[value="a"]')
    expect((input.element as HTMLInputElement).checked).toBe(true)

    await input.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
  })

  test('group clearable true clears even when the child clearable prop is false', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a', clearable: true }, [
      { value: 'a', label: 'Option A', clearable: false },
      { value: 'b', label: 'Option B', clearable: false },
    ])

    const input = wrapper.get('input[value="a"]')
    expect((input.element as HTMLInputElement).checked).toBe(true)

    await input.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
  })

  test('child clearable true clears the selection when group clearable is false', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a', clearable: false }, [
      { value: 'a', label: 'Option A', clearable: true },
      { value: 'b', label: 'Option B', clearable: false },
    ])

    const input = wrapper.get('input[value="a"]')
    expect((input.element as HTMLInputElement).checked).toBe(true)

    await input.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
  })

  test('child clearable true suppresses auto-selection when modelValue is omitted', async () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A', clearable: true },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()

    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('any clearable child suppresses auto-selection even when the first choice is not clearable', async () => {
    const wrapper = mountChoiceGroupWithChoices({}, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B', clearable: true },
    ])

    await nextTick()

    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('a selected non-clearable choice does not clear when another child is clearable', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a', clearable: false }, [
      { value: 'a', label: 'Option A', clearable: false },
      { value: 'b', label: 'Option B', clearable: true },
    ])

    const input = wrapper.get('input[value="a"]')
    expect((input.element as HTMLInputElement).checked).toBe(true)

    await input.trigger('click')

    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('changing clearable from true to false with no selection selects and emits the first enabled choice', async () => {
    const wrapper = mountChoiceGroupWithChoices({ clearable: true }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ clearable: false })
    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
  })

  test('changing clearable from false to true does not clear an existing valid selection', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'a' }, [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
      { value: 'c', label: 'Option C' },
    ])

    await nextTick()
    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.setProps({ clearable: true })
    await nextTick()

    expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
    expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(false)
    expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('unmounting the selected second choice reselects the first enabled choice', async () => {
    const wrapper = mount(DynamicChoiceGroup, {
      props: {
        modelValue: 'b',
        choices: [
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ],
      },
    })

    try {
      await nextTick()
      expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      await wrapper.setProps({ choices: [{ value: 'a', label: 'Option A' }] })
      await nextTick()

      expect(wrapper.find('input[value="b"]').exists()).toBe(false)
      expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
    } finally {
      wrapper.unmount()
    }
  })

  test('unmounting the selected first choice selects the next enabled choice', async () => {
    const wrapper = mount(DynamicChoiceGroup, {
      props: {
        modelValue: 'a',
        choices: [
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B', disabled: true },
          { value: 'c', label: 'Option C' },
        ],
      },
    })

    try {
      await nextTick()
      expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      await wrapper.setProps({
        choices: [
          { value: 'b', label: 'Option B', disabled: true },
          { value: 'c', label: 'Option C' },
        ],
      })
      await nextTick()

      expect(wrapper.find('input[value="a"]').exists()).toBe(false)
      expect((wrapper.get('input[value="c"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['c']])
    } finally {
      wrapper.unmount()
    }
  })

  test('an empty group with no clearable emits nothing and does not crash', async () => {
    const omitted = mount(ItChoiceGroup, { props: BASE_PROPS })
    const notClearable = mount(ItChoiceGroup, { props: { ...BASE_PROPS, clearable: false } })

    try {
      await nextTick()
      expect(omitted.emitted('update:modelValue')).toBeUndefined()
      expect(notClearable.emitted('update:modelValue')).toBeUndefined()
    } finally {
      omitted.unmount()
      notClearable.unmount()
    }
  })

  test('leaves all radios unchecked and emits nothing when modelValue is unknown and all children are disabled', async () => {
    const wrapper = mountChoiceGroupWithChoices({ modelValue: 'unknown' }, [
      { value: 'a', label: 'Option A', disabled: true },
      { value: 'b', label: 'Option B', disabled: true },
      { value: 'c', label: 'Option C', disabled: true },
    ])

    await nextTick()

    for (const input of wrapper.findAll('input[type="radio"]')) {
      expect((input.element as HTMLInputElement).checked).toBe(false)
    }
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('clicking an unselected choice in a clearable group selects it and does not clear it after a microtask', async () => {
    const wrapper = mount(DynamicChoiceGroup, {
      props: {
        modelValue: 'a',
        clearable: true,
        choices: [
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ],
      },
      attachTo: document.body,
    })

    try {
      await nextTick()
      expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      await wrapper.get('input[value="b"]').trigger('click')
      await nextTick()
      await Promise.resolve()

      expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['b']])

      await wrapper.get('input[value="b"]').trigger('click')
      await nextTick()
      await Promise.resolve()

      expect(wrapper.emitted('update:modelValue')).toEqual([['b'], [undefined]])
      for (const input of wrapper.findAll('input[type="radio"]')) {
        expect((input.element as HTMLInputElement).checked).toBe(false)
      }
    } finally {
      wrapper.unmount()
    }
  })

  test('clicking an unselected choice with a clearable child selects it and does not clear it after a microtask', async () => {
    const wrapper = mount(DynamicChoiceGroup, {
      props: {
        modelValue: 'a',
        clearable: false,
        choices: [
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B', clearable: true },
        ],
      },
      attachTo: document.body,
    })

    try {
      await nextTick()
      expect((wrapper.get('input[value="a"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      await wrapper.get('input[value="b"]').trigger('click')
      await nextTick()
      await Promise.resolve()

      expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['b']])

      await wrapper.get('input[value="b"]').trigger('click')
      await nextTick()
      await Promise.resolve()

      expect(wrapper.emitted('update:modelValue')).toEqual([['b'], [undefined]])
      for (const input of wrapper.findAll('input[type="radio"]')) {
        expect((input.element as HTMLInputElement).checked).toBe(false)
      }
    } finally {
      wrapper.unmount()
    }
  })

  test('unmounting the only clearable child allows auto-selection to resume', async () => {
    const wrapper = mount(DynamicChoiceGroup, {
      props: {
        choices: [
          { value: 'a', label: 'Option A', clearable: true },
          { value: 'b', label: 'Option B' },
        ],
      },
    })

    try {
      await nextTick()
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      for (const input of wrapper.findAll('input[type="radio"]')) {
        expect((input.element as HTMLInputElement).checked).toBe(false)
      }

      await wrapper.setProps({ choices: [{ value: 'b', label: 'Option B' }] })
      await nextTick()
      await nextTick()

      expect(wrapper.find('input[value="a"]').exists()).toBe(false)
      expect((wrapper.get('input[value="b"]').element as HTMLInputElement).checked).toBe(true)
      expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
    } finally {
      wrapper.unmount()
    }
  })
})
