<template>
    <div 
        class="h-screen flex flex-col max-w-screen mainBG items-center"
    >
        <div class="px-5 py-3">
            <h1>Arminovic Jeopardy</h1>
        </div> 
        <GameBoard :admin="false" class="grow py-3"/>
        <div class="h-64 py-3 px-5 flex w-screen justify-between max-w-[1800px]">
            <div class="cam">Host</div>
            <div 
                v-for="team in teams" 
                class="cam border-4"
                :class="{ 
                    'border-arminGold': isActiveTeam(team.name),
                    'border-arminBlue': isBuzzedTeam(team.name),
                }"
            >
                    {{ team.name }}
                    {{ team.points }}
            </div>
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
    const { resetPoints, updateTeamPoints} = teamsStore;

    const quizStore = useQuizStore();
    const { currentQuestion } = storeToRefs(quizStore);

    const authStore = useAuthStore();
    const { user } = storeToRefs(authStore);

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
            send(`${WebsocketMsg.CONNECT};Quiz;${user.value}`)
        },
        onDisconnected(ws) {
            send(`${WebsocketMsg.DISCONNECT};Quiz;${user.value}`)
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
                    // ANSWERED;{right|wrong}
                    userAnswer.value = values[1];
                    showAnswer.value = true;
                    return;
                case WebsocketMsg.RESETQUESTION:
                    resetSelectedQuestion();
                    return;
                case WebsocketMsg.TEAMUPDATE:
                    // TEAMUPDATE;{TeamName};{TeamPoints};{Buzzer}
                    const teamName = values[1];
                    const teamPoints = Number(values[2]);
                    updateTeamPoints(teamName, teamPoints);
                    return;
                case WebsocketMsg.RESETPOINTS:
                    resetPoints()
                    return;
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


<!--useAnimation-->
<!--useSound-->