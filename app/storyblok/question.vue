<template>
    <div 
        class="question"
        :class="[
            admin ? 'cursor-pointer w-[12rem] h-[4rem] hover:scale-105' : 'cursor-default',
            {'opacity-10' : question.clicked}
        ]"
        @click="!admin || $emit('selectQuestion', question.id)"
    >
        <span>{{ question.points }}</span>
        <button v-if="admin" @click.stop.prevent="resetClicked(question.id)" class="text-sm p-1">reset</button>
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