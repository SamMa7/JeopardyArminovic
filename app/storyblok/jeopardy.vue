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
                        'border-purple-500': isActiveTeam,
                        'border-red-600': isBuzzedTeam,
                    }"
                >
                        {{ team.name }}
                        {{ team.points }}
                </div>
            </ClientOnly>
        </div>
    </div>
</template>

<script setup lang="ts">
import { WebsocketMsg, type Question } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams, activeTeam, buzzedTeam } = storeToRefs(teamsStore);

    const quizStore = useQuizStore();

    const showModal = ref(false);
    const showAnswer = ref(false);
    const answeredRight = ref<undefined|true|false>(undefined);

    const isActiveTeam = (teamName: string) => teamName === activeTeam.value?.name;
    const isBuzzedTeam = (teamName: string) => teamName === buzzedTeam.value?.name && !isBuzzedTeam;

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
