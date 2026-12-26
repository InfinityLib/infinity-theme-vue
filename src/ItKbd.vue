<script setup lang="ts">
import { computed } from 'vue'

type Size = 'sm' | 'md' | 'lg'

interface Props {
  size?: Size
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
})

const classes = computed(() => ['it-kbd', `it-kbd-${props.size}`])
</script>

<template>
  <kbd :class="classes">
    <slot />
  </kbd>
</template>
