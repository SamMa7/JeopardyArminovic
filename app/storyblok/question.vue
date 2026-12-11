<template>
    <div 
        class=" bg-red-600 w-full flex items-center justify-center text-lg font-bold rounded-md"
        :class=" clickable ? 'cursor-pointer' : 'cursor-default'"
        @click="!clickable || $emit('selectQuestion', question.id)"
    >
        {{ question.points }}
    </div>

</template>

<script setup lang="ts">
    import type { Question } from '~/util/types';

    defineProps<{
        question: Question;
        clickable: Boolean;
    }>();
    
        defineEmits<{
        (e: 'selectQuestion', id: string): void
    }>()
</script>