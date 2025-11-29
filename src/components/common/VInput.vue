<script setup lang="ts">
withDefaults(defineProps<{
  id: string;
  label?: string | null;
  type?: string;
  name?: string;
  modelValue: string | number; // ✅ Support both string and number
  placeholder?: string;
  min?: number;
  max?: number;
  maxlength?: number;

  disabled?: boolean;   // ⬅ tambah ini
  readonly?: boolean;
}>(), {
  type: 'text',
  modelValue: '',
  disabled: false,
  readonly: false,
})

const emit = defineEmits(['update:modelValue'])
const handleInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target) {
    const value = target.value;
    // ✅ Convert to number if input type is number
    if (target.type === 'number' && value !== '') {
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
    <input
      :id="id"
      :type="type"
      :name="name"
      :value="modelValue"
      :disabled="disabled"
      :readonly="readonly"
      class="rounded-lg"
      @input="handleInput"
    />
  </div>
</template>