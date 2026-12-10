<template>
    <div 
        class=" bg-red-600 w-full flex items-center justify-center text-lg font-bold rounded-md cursor-default"
    >
        {{ question.points }}
    </div>

</template>

<script setup lang="ts">
    import type { Question } from '~/util/types';

    defineProps<{
        question: Question
    }>();
</script>