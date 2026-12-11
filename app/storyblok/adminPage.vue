<template>
    <div class="flex">
        <div class="flex flex-col gap-10 p-5 w-2/3">
            <div>
                <h2 class="pb-3 text-2xl">Controlls</h2>
                <div class="flex gap-5">
                    <button @click="() => {resetPoints(); resetPoints}">reset points</button>
                    <button @click="initialQuiz">Lade Quiz</button>
                    <button @click="initializeTeams">Lade Teams</button>
                </div>
                <div class="flex gap-2 items-center pt-3">
                    <label>Select Board:</label>
                    <select v-model="selectedBoard" @change="changeBoard">
                        <option v-for="board in quiz" :value="board">{{ board.name }}</option>
                    </select>
                </div>
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Punktevergabe</h2>
                <div class="flex gap-3">
                    <TeamsPicker v-model="teamPointsDropdown" />
                    <input v-model="inputValue" type="number" />
                    <button @click="points('+')" class="text-2xl">+</button>
                    <button @click="points('-')" class="text-2xl">-</button>
                </div>
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Navigation</h2>
                <div class="flex gap-5">
                    <nuxt-link to="/" class="button">Zum Spiel</nuxt-link>
                    <nuxt-link v-for="team in teams" :to="`/teams/${team.name.toLowerCase().replace(' ','-')}`" class="button">{{ team.name }}</nuxt-link>
                </div>
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Board</h2>
                selectedBoard: {{ selectedBoard?.name }}
                <GameBoard :clickable="true"/>
            </div>
            
        </div>
        <div class="flex flex-col gap-5 p-5 w-1/3">
            <button @click="messages = []">clear Messages</button>
            <ClientOnly>Websocket: {{ status }} </ClientOnly>
            <div v-for="message in messages"> {{ message }} </div>

        </div>
    </div>
</template>

<script setup lang="ts">
    import { useWebSocket } from '@vueuse/core'
    import TeamsPicker from '~/components/teamsPicker.vue';
    import { type Board, type Team, WebsocketMsg } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);
    const { initializeTeams, resetPoints, addPoints, substractPoints } = teamsStore;

    const quizStore = useQuizStore();
    const { activeBoard, quiz } = storeToRefs(quizStore);
    const { initialQuiz, setActiveBoard } = quizStore;

    const inputValue = ref(0);
    const teamPointsDropdown = ref<Team|undefined>(teams.value[0]);
    const selectedBoard = ref<Board|undefined>(activeBoard.value);

    const messages = ref<string[]>([]);
    const { status, send, open, close } = useWebSocket(`/ws/websocket`, {
        onMessage(ws, event) {
            const timestamp = new Date(event.timeStamp);
            const toTimeString = (time: number) => {
                return String(time).padStart(2, '0')
            }
            const timeString = `${toTimeString(timestamp.getHours())}:${toTimeString(timestamp.getMinutes())}:${toTimeString(timestamp.getSeconds())}`
            messages.value.push(`${timeString}: ${event.data}`);
        },
    });
    
    const points = (mathematicalSymbol: '+' | '-') => {
        if(!teamPointsDropdown.value) return;
        mathematicalSymbol == '-' ? substractPoints(teamPointsDropdown.value?.name, inputValue.value) : addPoints(teamPointsDropdown.value?.name, inputValue.value)
    };

    const changeBoard = () => {
        if (!selectedBoard.value) return;
        setActiveBoard(selectedBoard.value?.name)
    }

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>