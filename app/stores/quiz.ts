import { defineStore } from 'pinia'
import type { Question, Board } from '~/util/types';

export const useQuizStore = defineStore('quiz', () => {
    const quiz = ref<Board[]>([]);
    const activeIndex =ref<number>(0);
    const currentQuestion = ref<Question|undefined>(undefined);
    const activeBoard = computed(() => quiz.value[activeIndex.value]);

    const initialQuiz = async () => {
        console.log('inital Quiz');
        const storyblokApiToken = useRuntimeConfig().public.storyblokApiToken;

        try{
            const response = await $fetch('https://api.storyblok.com/v2/cdn/stories/game?token=' + storyblokApiToken);
            const data = response.story.content.boards;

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
            }) as Board[];
            
            activeIndex.value = 0;
            currentQuestion.value = undefined;
        } catch (e) {
            console.log(e)
        }
    };

    const getActiveBoard = () => {
        return quiz.value[activeIndex.value];
    }

    const findQuestion = (id: string | undefined) => {
        const activeBoard = getActiveBoard();
        if(!activeBoard) return;
        const questions = activeBoard.categories.flatMap((cat) => cat.questions);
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
        return question;
    }
    const resetClicked = (id: string | undefined) => {
        const question = findQuestion(id);
        if(question) question.clicked = false;
    }

    return {quiz, activeIndex, currentQuestion, activeBoard, initialQuiz, getActiveBoard, setCurrentQuestion, resetClicked };
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: true}
});
