<template>
    <div class="h-screen flex flex-col max-w-screen">
        <div class="px-5 py-3">
            <h1 class="text-3xl">Arminovic Jeopardy</h1>
            <h2>{{ activeBoard?.name }}</h2>
        </div> 
        <GameBoard :clickable="false" />
        <div class="h-64 bg-green-500 py-3 px-5 flex w-screen justify-between">
            <div v-for="(_, index) in Array(Number(teams.length+1))" class="bg-white aspect-video" >
                <div v-if="index && teams.length && teams[index-1]">
                    {{ teams[index-1]?.name }}
                    {{ teams[index-1]?.points }}
                </div>
                
            </div>
        </div>
    </div>

    <Transition>
        <div v-if="showModal" class="fixed top-0 left-0 right-0 bottom-0 size-full z-30">
            <div class="bg-black absolute w-full h-full opacity-80"/>
            <div class="bg-white fixed top-2/4 left-2/4 -translate-x-1/2 -translate-y-1/2 size-2/3 rounded-md items-center justify-center flex flex-col gap-10"> 
                <div v-if="!showAnswer" class="text-center text-8xl">{{ selectedQuestion?.question }}</div>
                <div v-if="showAnswer" class="text-center text-xl">{{ selectedQuestion?.answer }}</div>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
    import { WebsocketMsg, type Question } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);
    const { resetPoints, addPoints, substractPoints} = teamsStore;

    const quizStore = useQuizStore();
    const { activeBoard } = storeToRefs(quizStore);
    const { setActiveBoard, getQuestion } = quizStore;

    const showModal = ref(false);
    const showAnswer = ref(false);
    const answeredRight = ref<undefined|true|false>(undefined);
    const selectedQuestion = ref<Question | undefined>();

    const resetSelectedQuestion = () => {
        showAnswer.value = false;
        showModal.value = false;
        answeredRight.value = undefined;
    }

    const {open, close, send} = useWebSocket(`/ws/websocket`, {
        onConnected(ws) {
            send(`Quiz ist Connected`)
        },
        onDisconnected(ws) {
            send(`Quiz ist Disconnected`)
        },
        onMessage(ws, event) {
            const message = event.data;
            console.log('Message: ', message);
            const values = message.replace(' ', '').split(';');

            switch (values[0] as WebsocketMsg) {
                case WebsocketMsg.RESETPOINTS:
                    resetPoints();
                    return;
                case WebsocketMsg.MINUS:
                    substractPoints(values[1], Number(values[2]));
                    return;
                case WebsocketMsg.PLUS:
                    addPoints(values[1], Number(values[2]));
                    return;
                case WebsocketMsg.CHANGEBOARD:
                    setActiveBoard(values[1]);
                    return;
                case WebsocketMsg.OPENQUESTION:
                    showModal.value = true;
                    return;
                case WebsocketMsg.SHOWANSWER:
                    showAnswer.value = true;
                    return;
                case WebsocketMsg.RIGHT:
                    answeredRight.value = true;
                    showAnswer.value = true;
                    return;
                case WebsocketMsg.WRONG:
                    answeredRight.value = false;
                    showAnswer.value = true;
                    return;
                case WebsocketMsg.RESETQUESTION:
                    resetSelectedQuestion();
                case WebsocketMsg.SETQUESTION: 
                    selectedQuestion.value = getQuestion(values[1]);
                default:
                    console.log(values);
            }
        },
    });

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>
