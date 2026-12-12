<template>
    <div 
        class="w-full flex items-center justify-center text-lg font-bold rounded-md flex-col"
        :class="[
            admin ? 'cursor-pointer' : 'cursor-default',
            question.clicked ? 'bg-red-300' : 'bg-red-600'
        ]"
        @click="!admin || $emit('selectQuestion', question.id)"
    >
        <span>{{ question.points }}</span>
        <button v-if="admin" @click.stop.prevent="resetClicked(question.id)" class="text-sm p-1 font-extralight">reset</button>
    </div>

</template>

<script setup lang="ts">
    import type { Question } from '~/util/types';

    const quizStore = useQuizStore(); 
    const { resetClicked } = quizStore;

    defineProps<{
        question: Question;
        admin: Boolean;
    }>();
    
        defineEmits<{
        (e: 'selectQuestion', id: string): void
    }>()
</script>