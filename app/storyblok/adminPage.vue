<template>
    <div class="flex h-screen">
        <div class="flex flex-col gap-10 p-5 w-2/3">
            <div>
                <div class="flex gap-10">
                    <div class="flex flex-col gap-3">
                        <h2 class="text-2xl">Board</h2>
                        <ClientOnly>
                            <div>
                                <label class="pr-3">Select Board:</label>
                                <select v-model="selectedBoard" @change="changeBoard">
                                    <option v-for="board in quiz" :value="board">{{ board.name }}</option>
                                </select>
                            </div>
                        </ClientOnly>
                        <GameBoard :clickable="true" @select-question="(question) => selectQuestion(question)" class=" max-w-[500px]"/>
                    </div>
                    <div class="flex flex-col gap-3"> 
                        <h2 class="text-2xl">Aktive Frage</h2>
                        <span>Frage: {{ currentQuestion?.question }}</span>
                        <span>Antwort: {{ currentQuestion?.answer }}</span>
                        <button @click="setCurrentQuestion(undefined)">reset selected Question</button>
                    </div>
                </div>
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Controlls</h2>
                <div class="flex gap-5">
                    <button @click="initialQuiz">Lade Quiz</button>
                    <button @click="initializeTeams">Lade Teams</button>
                    
                </div>
            </div>
            <div class="flex gap-10">
                
                <div class="flex flex-col gap-3">
                    <h2 class="text-2xl">Punktevergabe</h2>
                    <div class="flex gap-3">
                        <TeamsPicker v-model="teamPointsDropdown" />
                        <input v-model="inputValue" type="number" />
                        <button @click="points('+')" class="text-2xl">+</button>
                        <button @click="points('-')" class="text-2xl">-</button>
                    </div>
                    <button @click="() => {resetPoints(); resetPoints}">reset ALL points</button>
                </div>
                <div class="flex flex-col gap-3">
                    <h2 class="text-2xl">Punktestand</h2>
                    <table>
                        <tr>
                            <th class=" text-left">Team</th>
                            <th class=" text-left">Punkte</th>
                        </tr>
                        <tr v-for="team in teams">
                            <td>{{ team.name }}</td>
                            <td>{{ team.points }}</td>
                        </tr>
                    </table>
                </div>
                
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Navigation</h2>
                <div class="flex gap-5">
                    <ClientOnly>
                        <nuxt-link to="/" target="_blank" class="button" >Zum Spiel</nuxt-link>
                        <nuxt-link v-for="team in teams" :to="`/teams/${team.name.toLowerCase().replace(' ','-')}`" target="_blank" class="button">{{ team.name }}</nuxt-link>
                    </ClientOnly>
                </div>
            </div>
        </div>
        <div class="flex flex-col gap-5 p-5 w-1/3 bg-slate-200 m-10 rounded-lg">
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
    const { activeBoard, quiz, currentQuestion } = storeToRefs(quizStore);
    const { initialQuiz, setActiveBoard, setCurrentQuestion } = quizStore;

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

    const selectQuestion = (questionId: string) => {
        //on Admin Board
        setCurrentQuestion(questionId);
        //on Game Board
    }

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>