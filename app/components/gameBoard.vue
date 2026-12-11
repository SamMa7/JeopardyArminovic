<template>
    <ClientOnly>
        <div :class="`grid grid-cols-${activeBoard?.categories.length} gap-4 grow bg-blue-600 px-5 py-3`">
            <div v-for="category in activeBoard?.categories" class="col-span-1">
                <Category :category="category" :questionCols="highestQuestionCount" @select-question="(question) => $emit('selectQuestion', question)" :clickable="clickable"/>
            </div>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
    import Category from '~/storyblok/category.vue';

    defineProps({
        clickable: Boolean,
    })

    defineEmits<{
        (e: 'selectQuestion', id: string): void
    }>()

    const quizStore = useQuizStore();
    const { activeBoard } = storeToRefs(quizStore);

    const highestQuestionCount = computed(() => {
        var count = 0;
        activeBoard.value?.categories.forEach((category: { questions: string | any[]; }) => {
            if(category.questions.length > count) count = category.questions.length;
        });
        return count;
    });
</script>
