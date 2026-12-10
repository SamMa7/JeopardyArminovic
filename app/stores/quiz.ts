import { defineStore } from 'pinia'
import Category from '~/storyblok/category.vue';
import type { Board } from '~/util/types';

export const useQuizStore = defineStore('quiz', () => {
    const quiz = ref<Board[]>([]);
    const activeBoard =ref<Board>();

    const initialQuiz = async () => {
        const storyblokApiToken = useRuntimeConfig().public.storyblokApiToken;

        try{
            const response = await $fetch('https://api.storyblok.com/v2/cdn/stories/game?token=' + storyblokApiToken);
            const data = response.story.content.boards;
            console.log(response);
            console.log(data);

            quiz.value = data.map((board) => {
                return {
                    ...board,
                    categories: board.categories.map((category) => {
                        return {
                            ...category,
                            questions: category.questions.map((question) => {
                                return {
                                    ...question,
                                    id: question._uid,
                                    clicked: false,
                                }
                            })
                        }
                    })
                }
            })
            
            activeBoard.value = quiz.value[0];
        } catch (e) {
            console.log(e)
        }
    };

    const setActiveBoard = (name: string) => {
        const findBoard = quiz.value.find(board => board.name === name);
        if(!findBoard) return;
        activeBoard.value = findBoard;
    }

    const getQuestion = (id: string) => {
        return activeBoard.value?.categories.find(Category => Category.questions.find(question => question.id === id))
    }

    return {quiz, initialQuiz, activeBoard, setActiveBoard, getQuestion};
}, {persist: {
    storage: piniaPluginPersistedstate.localStorage(),
}})