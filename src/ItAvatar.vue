<script setup lang="ts">
import { computed } from 'vue'

type Size = 'sm' | 'md' | 'lg'
type Shape = 'circle' | 'square'

interface Props {
  src?: string
  alt?: string
  name?: string
  size?: Size
  shape?: Shape
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  shape: 'circle',
})

const classes = computed(() => [
  'it-avatar',
  `it-avatar-${props.size}`,
  `it-avatar-${props.shape}`,
])

const accessibleLabel = computed(() => props.alt ?? props.name ?? '')

const initials = computed(() => {
  const words = (props.name ?? '').match(/\S+/g)
  if (!words) return ''

  const first = words[0] as string
  const last = words.length > 1 ? (words[words.length - 1] as string) : ''
  const firstInitial = [...first][0] as string
  const lastInitial = last ? ([...last][0] as string) : ''
  return `${firstInitial}${lastInitial}`.toUpperCase()
})
</script>

<template>
  <img v-if="props.src" :class="classes" :src="props.src" :alt="accessibleLabel" />
  <span
    v-else
    :class="classes"
    :role="accessibleLabel ? 'img' : undefined"
    :aria-label="accessibleLabel || undefined"
    :aria-hidden="accessibleLabel ? undefined : 'true'"
  >
    <slot>{{ initials }}</slot>
  </span>
</template>
