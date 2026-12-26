<script setup lang="ts">
type Variant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'ghost'
type Size = 'sm' | 'md'

interface Props {
  variant?: Variant
  size?: Size
  outline?: boolean
  soft?: boolean
  removable?: boolean
  disabled?: boolean
  /** Accessible name of the remove button. */
  removeLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  size: 'md',
  outline: false,
  soft: false,
  removable: false,
  disabled: false,
  removeLabel: 'Remove',
})

const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span
    class="it-badge"
    :class="[
      `it-badge-${props.variant}`,
      {
        'it-badge-sm': props.size === 'sm',
        'it-badge-outline': props.outline,
        'it-badge-soft': props.soft,
      },
    ]"
  >
    <slot />
    <button
      v-if="props.removable"
      type="button"
      class="it-badge-remove"
      :disabled="props.disabled"
      :aria-label="props.removeLabel"
      @click="emit('remove')"
    >
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
        <path
          d="M2.5 2.5l7 7m0-7l-7 7"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </span>
</template>
