import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, test } from 'vitest'

import ItDisclosure from './ItDisclosure.vue'

const ICONS = ['chevron', 'plus'] as const
const ICON_PLACEMENTS = ['start', 'end'] as const

type DisclosureProps = {
  summary: string
  modelValue?: boolean
  icon?: (typeof ICONS)[number]
  iconPlacement?: (typeof ICON_PLACEMENTS)[number]
}

function mountDisclosure(props: DisclosureProps = { summary: 'More details' }) {
  return mount(ItDisclosure, { props })
}

async function toggleDetails(wrapper: VueWrapper, open: boolean) {
  ;(wrapper.element as HTMLDetailsElement).open = open
  await wrapper.trigger('toggle')
}

describe('ItDisclosure', () => {
  test('renders a native details.it-disclosure root with one summary and one content div in order', () => {
    const wrapper = mountDisclosure()

    expect(wrapper.element.tagName).toBe('DETAILS')
    expect(wrapper.classes()).toContain('it-disclosure')
    expect(wrapper.findAll('summary')).toHaveLength(1)
    expect(wrapper.findAll('.it-disclosure-summary')).toHaveLength(1)
    expect(wrapper.findAll('.it-disclosure-content')).toHaveLength(1)

    const summary = wrapper.get('.it-disclosure-summary')
    expect(summary.element.tagName).toBe('SUMMARY')
    expect(summary.classes()).toContain('it-disclosure-summary')

    const content = wrapper.get('.it-disclosure-content')
    expect(content.element.tagName).toBe('DIV')

    const html = wrapper.html()
    const summaryIndex = html.indexOf('<summary')
    const contentIndex = html.indexOf('it-disclosure-content')
    expect(summaryIndex).toBeGreaterThan(-1)
    expect(contentIndex).toBeGreaterThan(summaryIndex)
  })

  test('renders the required summary prop as the visible summary text', () => {
    const wrapper = mountDisclosure({ summary: 'Shipping details' })

    expect(wrapper.get('summary').text()).toBe('Shipping details')
  })

  test('renders an empty aria-hidden icon span before a label span inside the summary', () => {
    const wrapper = mountDisclosure({ summary: 'Shipping details' })

    const summary = wrapper.get('summary')
    const icon = summary.get('.it-disclosure-icon')
    const label = summary.get('.it-disclosure-label')

    expect(icon.element.tagName).toBe('SPAN')
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(icon.text()).toBe('')

    expect(label.element.tagName).toBe('SPAN')
    expect(label.text()).toBe('Shipping details')

    expect(summary.findAll('.it-disclosure-icon')).toHaveLength(1)
    expect(summary.findAll('.it-disclosure-label')).toHaveLength(1)

    const html = summary.html()
    const iconIndex = html.indexOf('it-disclosure-icon')
    const labelIndex = html.indexOf('it-disclosure-label')
    expect(iconIndex).toBeGreaterThan(-1)
    expect(labelIndex).toBeGreaterThan(iconIndex)

    expect(summary.text()).toBe('Shipping details')
  })

  test('applies the default chevron icon and start placement classes only', () => {
    const wrapper = mountDisclosure()

    expect(wrapper.classes()).toContain('it-disclosure-icon-chevron')
    expect(wrapper.classes()).toContain('it-disclosure-icon-start')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-plus')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-end')
  })

  test.each(ICONS)(
    'applies the %s icon class and no other icon class',
    (icon) => {
      const wrapper = mountDisclosure({ summary: 'Details', icon })

      expect(wrapper.classes()).toContain(`it-disclosure-icon-${icon}`)
      for (const other of ICONS) {
        if (other !== icon) {
          expect(wrapper.classes(), `icon ${icon} vs ${other}`).not.toContain(
            `it-disclosure-icon-${other}`,
          )
        }
      }
    },
  )

  test('updating icon with setProps replaces the icon class on the root', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', icon: 'chevron' })

    expect(wrapper.classes()).toContain('it-disclosure-icon-chevron')

    await wrapper.setProps({ icon: 'plus' })
    expect(wrapper.classes()).toContain('it-disclosure-icon-plus')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-chevron')

    await wrapper.setProps({ icon: 'chevron' })
    expect(wrapper.classes()).toContain('it-disclosure-icon-chevron')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-plus')
  })

  test.each(ICON_PLACEMENTS)(
    'applies the %s icon placement class and no other placement class',
    (iconPlacement) => {
      const wrapper = mountDisclosure({ summary: 'Details', iconPlacement })

      expect(wrapper.classes()).toContain(`it-disclosure-icon-${iconPlacement}`)
      for (const other of ICON_PLACEMENTS) {
        if (other !== iconPlacement) {
          expect(wrapper.classes(), `icon placement ${iconPlacement} vs ${other}`).not.toContain(
            `it-disclosure-icon-${other}`,
          )
        }
      }
    },
  )

  test('updating iconPlacement with setProps replaces the placement class on the root', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', iconPlacement: 'start' })

    expect(wrapper.classes()).toContain('it-disclosure-icon-start')

    await wrapper.setProps({ iconPlacement: 'end' })
    expect(wrapper.classes()).toContain('it-disclosure-icon-end')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-start')

    await wrapper.setProps({ iconPlacement: 'start' })
    expect(wrapper.classes()).toContain('it-disclosure-icon-start')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-end')
  })

  test('icon and iconPlacement combine independently on the root', () => {
    const wrapper = mountDisclosure({
      summary: 'Details',
      icon: 'plus',
      iconPlacement: 'end',
    })

    expect(wrapper.classes()).toContain('it-disclosure-icon-plus')
    expect(wrapper.classes()).toContain('it-disclosure-icon-end')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-chevron')
    expect(wrapper.classes()).not.toContain('it-disclosure-icon-start')
  })

  test('wraps the default slot content in .it-disclosure-content and preserves its markup', () => {
    const wrapper = mount(ItDisclosure, {
      props: { summary: 'Details' },
      slots: {
        default:
          '<p>Intro paragraph</p><ul><li>First item</li><li>Second item</li></ul><a href="/more">Read more</a>',
      },
    })

    const content = wrapper.get('.it-disclosure-content')
    expect(content.findAll('p')).toHaveLength(1)
    expect(content.get('p').text()).toBe('Intro paragraph')
    expect(content.findAll('ul')).toHaveLength(1)
    expect(content.findAll('li')).toHaveLength(2)
    expect(content.get('li').text()).toBe('First item')
    expect(content.findAll('a')).toHaveLength(1)
    expect(content.get('a').attributes('href')).toBe('/more')
    expect(content.get('a').text()).toBe('Read more')
  })

  test('renders the summary slot inside .it-disclosure-label while keeping the icon span before it', () => {
    const wrapper = mount(ItDisclosure, {
      props: { summary: 'Fallback summary' },
      slots: {
        summary: '<strong class="summary-title">Custom</strong> <em>summary</em>',
      },
    })

    const summary = wrapper.get('summary')
    const icon = summary.get('.it-disclosure-icon')
    const label = summary.get('.it-disclosure-label')

    expect(icon.element.tagName).toBe('SPAN')
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(icon.text()).toBe('')

    expect(label.element.tagName).toBe('SPAN')
    expect(label.get('strong.summary-title').text()).toBe('Custom')
    expect(label.get('em').text()).toBe('summary')
    expect(label.text()).toBe('Custom summary')
    expect(label.text()).not.toBe('Fallback summary')

    expect(summary.findAll('.it-disclosure-icon')).toHaveLength(1)
    expect(summary.findAll('.it-disclosure-label')).toHaveLength(1)

    const html = summary.html()
    const iconIndex = html.indexOf('it-disclosure-icon')
    const labelIndex = html.indexOf('it-disclosure-label')
    expect(iconIndex).toBeGreaterThan(-1)
    expect(labelIndex).toBeGreaterThan(iconIndex)
  })

  test('falls back to the summary prop inside .it-disclosure-label when no summary slot is provided', () => {
    const wrapper = mount(ItDisclosure, {
      props: { summary: 'Fallback summary' },
    })

    const label = wrapper.get('.it-disclosure-label')
    expect(label.element.tagName).toBe('SPAN')
    expect(label.text()).toBe('Fallback summary')
    expect(wrapper.get('summary').text()).toBe('Fallback summary')
  })

  test('is closed by default when modelValue is omitted or false', () => {
    const omitted = mountDisclosure()
    const falseWrapper = mountDisclosure({ summary: 'Details', modelValue: false })

    expect(omitted.attributes('open')).toBeUndefined()
    expect((omitted.element as HTMLDetailsElement).open).toBe(false)
    expect(falseWrapper.attributes('open')).toBeUndefined()
    expect((falseWrapper.element as HTMLDetailsElement).open).toBe(false)
  })

  test('is open when modelValue is true', () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: true })

    expect(wrapper.attributes('open')).toBeDefined()
    expect((wrapper.element as HTMLDetailsElement).open).toBe(true)
  })

  test('updating modelValue through setProps toggles the reflected open attribute', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: false })

    await wrapper.setProps({ modelValue: true })
    expect(wrapper.attributes('open')).toBeDefined()
    expect((wrapper.element as HTMLDetailsElement).open).toBe(true)

    await wrapper.setProps({ modelValue: false })
    expect(wrapper.attributes('open')).toBeUndefined()
    expect((wrapper.element as HTMLDetailsElement).open).toBe(false)
  })

  test('emits update:modelValue with true when the details are opened via toggle', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: false })

    await toggleDetails(wrapper, true)

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  test('emits update:modelValue with false when the details are closed via toggle', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: true })

    await toggleDetails(wrapper, false)

    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })

  test('does not emit update:modelValue on mount for default false or initial true', () => {
    const defaultWrapper = mountDisclosure({ summary: 'Details' })
    const openWrapper = mountDisclosure({ summary: 'Details', modelValue: true })

    expect(defaultWrapper.emitted('update:modelValue')).toBeUndefined()
    expect(openWrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('does not emit update:modelValue when toggle fires but open still matches true', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: true })

    ;(wrapper.element as HTMLDetailsElement).open = true
    await wrapper.trigger('toggle')

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test.each([
    { modelValue: false, open: false },
    { modelValue: true, open: true },
  ])(
    'does not emit update:modelValue when toggle open=$open matches modelValue=$modelValue',
    async ({ modelValue, open }) => {
      const wrapper = mountDisclosure({ summary: 'Details', modelValue })

      await toggleDetails(wrapper, open)

      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    },
  )

  test('does not emit update:modelValue for a prop-driven change or a matching toggle afterwards', async () => {
    const wrapper = mountDisclosure({ summary: 'Details', modelValue: false })

    await wrapper.setProps({ modelValue: true })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    ;(wrapper.element as HTMLDetailsElement).open = true
    await wrapper.trigger('toggle')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  test('passes normal attributes such as class and id through to the root details element', () => {
    const wrapper = mount(ItDisclosure, {
      props: { summary: 'Details' },
      attrs: { class: 'custom-disclosure', id: 'disclosure-1' },
    })

    expect(wrapper.classes()).toContain('it-disclosure')
    expect(wrapper.classes()).toContain('custom-disclosure')
    expect(wrapper.attributes('id')).toBe('disclosure-1')
  })
})
