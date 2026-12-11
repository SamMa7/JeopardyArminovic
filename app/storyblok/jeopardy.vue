<template>
    <div class="h-screen flex flex-col max-w-screen">
        <div class="px-5 py-3">
            <h1 class="text-3xl">Arminovic Jeopardy</h1>
        </div> 
        <GameBoard :clickable="false"/>
        <div class="h-64 bg-green-500 py-3 px-5 flex w-screen justify-between">
            <ClientOnly>
                <div v-for="(_, index) in Array(Number(teams.length+1))" class="bg-white aspect-video" >
                    <div v-if="index && teams.length && teams[index-1]">
                        {{ teams[index-1]?.name }}
                        {{ teams[index-1]?.points }}
                    </div>
                    
                </div>
            </ClientOnly>
        </div>
    </div>
</template>

<script setup lang="ts">
import { WebsocketMsg, type Question } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);

    const quizStore = useQuizStore();

    const showModal = ref(false);
    const showAnswer = ref(false);
    const answeredRight = ref<undefined|true|false>(undefined);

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
            const values = message.replace(' ', '').split(';');

            switch (values[0] as WebsocketMsg) {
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
