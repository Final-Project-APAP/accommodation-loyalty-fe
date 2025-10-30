<script setup lang="ts">
withDefaults(defineProps<{
  id: string;
  label?: string | null;
  name?: string;
  modelValue: string | number; // ✅ Support both string and number
}>(), {
  modelValue: '',
});

const emit = defineEmits(['update:modelValue'])
const handleInput = (e: Event) => {
  const target = e.target as HTMLSelectElement;
  if (target) {
    const value = target.value;
    // ✅ Try to convert to number if it's a valid number
    if (value !== '' && !isNaN(Number(value))) {
      emit('update:modelValue', Number(value));
    } else {
      emit('update:modelValue', value);
    }
  }
}
</script>

<template>
  <div class="flex flex-col gap-1 w-full">
    <label :for="id" v-if="label">{{ label }}</label>
    <select
      :id="id"
      :value="modelValue"
      :name="name"
      class="rounded-lg"
      @input="handleInput"
    >
      <slot></slot>
    </select>
  </div>
</template>