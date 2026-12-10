import { defineStore } from 'pinia'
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

    return {quiz, initialQuiz, activeBoard, setActiveBoard};
}, {persist: {
    storage: piniaPluginPersistedstate.localStorage(),
}})