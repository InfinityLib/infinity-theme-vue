<script setup lang="ts">
import { computed } from 'vue'

type Icon = 'chevron' | 'plus'
type IconPlacement = 'start' | 'end'

interface Props {
  summary: string
  icon?: Icon
  iconPlacement?: IconPlacement
}

const props = withDefaults(defineProps<Props>(), {
  icon: 'chevron',
  iconPlacement: 'start',
})

const open = defineModel<boolean>({ default: false })

const classes = computed(() => [
  `it-disclosure-icon-${props.icon}`,
  `it-disclosure-icon-${props.iconPlacement}`,
])

function onToggle(event: Event) {
  open.value = (event.currentTarget as HTMLDetailsElement).open
}
</script>

<template>
  <details class="it-disclosure" :class="classes" :open="open" @toggle="onToggle">
    <summary class="it-disclosure-summary">
      <span class="it-disclosure-icon" aria-hidden="true"></span>
      <span class="it-disclosure-label"><slot name="summary">{{ props.summary }}</slot></span>
    </summary>
    <div class="it-disclosure-content">
      <slot />
    </div>
  </details>
</template>
