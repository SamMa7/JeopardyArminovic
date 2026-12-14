<template>
    <div 
        class="question cursor-default"
        :class="[
            {'w-[12rem] h-[4rem]' : admin},
            {' opacity-30' : question.clicked}, 
            {'hover:scale-105 transition-all cursor-pointer' : !question.clicked && admin}
        ]"
        @click="(!admin || question.clicked) || $emit('selectQuestion', question.id)"
    >
        <h3>{{ question.points }}</h3>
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