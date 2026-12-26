import { expect } from 'vitest'

type ClassWrapper = {
  classes(): string[]
  setProps(props: Record<string, unknown>): Promise<void>
}

type TextGetter = {
  text(): string
  get(selector: string): TextGetter
}

type LabelWrapper = {
  get(selector: string): TextGetter
}

export function expectExclusiveClass(
  wrapper: Pick<ClassWrapper, 'classes'>,
  className: string,
  candidates: readonly string[],
) {
  expect(wrapper.classes()).toContain(className)
  for (const candidate of candidates) {
    if (candidate !== className) {
      expect(wrapper.classes(), `${className} vs ${candidate}`).not.toContain(candidate)
    }
  }
}

export async function expectClassSwap(wrapper: ClassWrapper, prop: string, prefix: string, values: readonly string[]) {
  for (const [index, value] of values.entries()) {
    if (index > 0) await wrapper.setProps({ [prop]: value })
    expectExclusiveClass(
      wrapper,
      `${prefix}-${value}`,
      values.map((candidate) => `${prefix}-${candidate}`),
    )
  }
}

export function expectSlottedLabel(wrapper: LabelWrapper, strong: string, em: string) {
  const label = wrapper.get('label')
  expect(label.get('span strong').text()).toBe(strong)
  expect(label.get('span em').text()).toBe(em)
  expect(label.get('span').text()).toBe(`${strong} ${em}`)
  expect(label.get('span').text()).not.toBe('Fallback label')
}

export function trackInputValueAssignments(input: HTMLInputElement) {
  const assignments: string[] = []
  let currentValue = input.value

  Object.defineProperty(input, 'value', {
    configurable: true,
    get() {
      return currentValue
    },
    set(value: string) {
      assignments.push(value)
      currentValue = value
    },
  })

  return assignments
}

export function captureValueAssignmentsDuringMount(mountComponent: () => void) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  const originalGet = descriptor?.get
  const originalSet = descriptor?.set
  if (!descriptor || !originalGet || !originalSet) {
    throw new Error('Expected HTMLInputElement value accessor')
  }

  const assignments: string[] = []
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    configurable: true,
    get: originalGet,
    set(value: string) {
      assignments.push(value)
      originalSet.call(this, value)
    },
  })

  try {
    mountComponent()
  } finally {
    Object.defineProperty(HTMLInputElement.prototype, 'value', descriptor)
  }

  return assignments
}
