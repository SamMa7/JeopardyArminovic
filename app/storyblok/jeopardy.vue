<template>
    <div class="h-screen flex flex-col max-w-screen">
        <div class="px-5 py-3">
            <h1 class="text-3xl">Arminovic Jeopardy</h1>
        </div> 
        <GameBoard :clickable="false"/>
        <div class="h-64 bg-green-500 py-3 px-5 flex w-screen justify-between">
                <div 
                    class="bg-white aspect-video" 
                >
                    Host
                </div>
            <ClientOnly>
                <div 
                    v-for="team in teams" 
                    class="bg-white aspect-video border-4"
                    :class="{ 
                        'border-yellow-500': isActiveTeam(team.name),
                        'border-orange-500': isBuzzedTeam(team.name),
                    }"
                >
                        {{ team.name }}
                        {{ team.points }}
                </div>
            </ClientOnly>
        </div>
        <Modal :show-modal="showModal">
            <div 
                class="bg-white fixed top-2/4 left-2/4 -translate-x-1/2 -translate-y-1/2 size-2/3 rounded-md items-center justify-center flex flex-col gap-10 border-4"
                :class="{ 
                        'border-red-500': userAnswer == 'wrong',
                        'border-green-500': userAnswer == 'right',
                    }"
            > 
                <div class="text-center text-8xl">{{ currentQuestion?.question }}</div>
                <div v-if="showAnswer" class="text-center text-xl">{{ currentQuestion?.answer }}</div>
            </div>
        </Modal>
    </div>
</template>

<script setup lang="ts">
import Modal from '~/components/modal.vue';
import { WebsocketMsg, type Question } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams, activeTeam, buzzedTeam } = storeToRefs(teamsStore);

    const quizStore = useQuizStore();
    const { currentQuestion } = storeToRefs(quizStore);

    const showModal = ref(false);
    const showAnswer = ref(false);
    const userAnswer = ref<undefined|'right'|'wrong'>(undefined);

    const isBuzzedTeam = (teamName: string) => teamName === buzzedTeam.value?.name;
    const isActiveTeam = (teamName: string) => teamName === activeTeam.value?.name && !isBuzzedTeam(teamName);

    const resetSelectedQuestion = () => {
        showAnswer.value = false;
        showModal.value = false;
        userAnswer.value = undefined;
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
                    resetSelectedQuestion()
                    showModal.value = true;
                    return;
                case WebsocketMsg.SHOWANSWER:
                    showAnswer.value = true;
                    return;
                case WebsocketMsg.ANSWERED:
                    userAnswer.value = values[1];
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
