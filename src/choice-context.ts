import type { ComputedRef, InjectionKey } from 'vue'

export interface ChoiceOption {
  value: ComputedRef<string>
  disabled: ComputedRef<boolean>
  clearable: ComputedRef<boolean>
}

export interface ChoiceGroupContext {
  name: ComputedRef<string>
  disabled: ComputedRef<boolean>
  required: ComputedRef<boolean>
  invalid: ComputedRef<boolean>
  clearable: ComputedRef<boolean>
  model: { value: string | undefined }
  register: (option: ChoiceOption) => () => void
}

export const CHOICE_GROUP_KEY: InjectionKey<ChoiceGroupContext> = Symbol('it-choice-group')
