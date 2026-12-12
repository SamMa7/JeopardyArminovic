import { defineStore } from 'pinia'
import type { Question, Board } from '~/util/types';

export const useQuizStore = defineStore('quiz', () => {
    const quiz = ref<Board[]>([]);
    const activeBoard =ref<Board>();
    const currentQuestion = ref<Question|undefined>(undefined);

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
                                    category: category.header,
                                    id: question._uid,
                                    clicked: false,
                                    points: Number(question.points)
                                }
                            })
                        }
                    })
                }
            })
            
            activeBoard.value = quiz.value[0];
            currentQuestion.value = undefined;
        } catch (e) {
            console.log(e)
        }
    };

    const setActiveBoard = (name: string) => {
        const findBoard = quiz.value.find(board => board.name === name);
        if(!findBoard) return;
        activeBoard.value = findBoard;
    }

    const findQuestion = (id: string | undefined) => {
        if(!activeBoard) return;
        const questions = activeBoard.value?.categories.flatMap((cat) => cat.questions);
        return questions?.find(question => question.id === id);
    }

    const setCurrentQuestion = (id: string | undefined) => {
        if(id === undefined) {
            currentQuestion.value = undefined;
            return false;
        }
        const question = findQuestion(id);
        if(question) {
            question.clicked = true;
            currentQuestion.value = question;
        }
    }
    const resetClicked = (id: string | undefined) => {
        const question = findQuestion(id);
        if(question) question.clicked = false;
    }

    return {quiz, activeBoard, currentQuestion, initialQuiz, setActiveBoard, setCurrentQuestion, resetClicked};
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: true}
});
