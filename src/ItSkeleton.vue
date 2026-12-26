<script setup lang="ts">
import { computed } from 'vue'

type CssSize = string | number

interface Props {
  /** Any CSS length; numbers are treated as pixels. Defaults to 100%. */
  width?: CssSize
  /** Any CSS length; numbers are treated as pixels. Defaults to 1rem. */
  height?: CssSize
  circle?: boolean
  animated?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  circle: false,
  animated: true,
  block: false,
})

const classes = computed(() => ({
  'it-skeleton-circle': props.circle,
  'it-skeleton-static': !props.animated,
  'it-skeleton-block': props.block,
}))

const skeletonStyle = computed(() => ({
  '--it-skeleton-inline-size':
    typeof props.width === 'number' ? `${props.width}px` : (props.width ?? ''),
  '--it-skeleton-block-size':
    typeof props.height === 'number' ? `${props.height}px` : (props.height ?? ''),
}))
</script>

<template>
  <span
    class="it-skeleton"
    :class="classes"
    :style="skeletonStyle"
    aria-hidden="true"
  />
</template>
