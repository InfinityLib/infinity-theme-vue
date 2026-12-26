<script setup lang="ts">
interface Props {
  value: string
  text?: string
}

defineProps<Props>()
</script>

<template>
  <option :value="value"><slot>{{ text }}</slot></option>
</template>
