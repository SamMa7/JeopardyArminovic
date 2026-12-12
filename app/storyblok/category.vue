<template>
    <div class="flex flex-col gap-3 items-center">
        <h2 
            class="category"
            :class="{'h-[4rem] w-[13rem]' : admin}"
        >{{ category.header }}</h2>
        <div :class="`grid grid-rows-${questionCols} gap-3 grow justify-center`">
            <template v-for="question in category.questions">
                <Question :question="question" @select-question="(question) => $emit('selectQuestion', question)" :admin="admin"/>
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Category } from '~/util/types';

    defineProps<{
        category: Category;
        questionCols: number;
        admin: Boolean;
    }>();

    defineEmits<{
        (e: 'selectQuestion', id: string): void
    }>()
</script>