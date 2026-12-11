<template>
    <div class="flex h-screen">
        <div class="flex flex-col gap-10 p-5 w-2/3">
            <div>
                <div class="flex gap-10">
                    <div class="flex flex-col gap-2">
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
                    <div class="flex flex-col gap-2"> 
                        <h2 class="text-2xl">Team</h2>
                        
                        <span>Team als erstes gebuzzert: {{ buzzerdTeam?.name }}</span>
                        <h2 class="text-2xl">Aktive Frage</h2>
                        <ClientOnly>
                            <span>Frage: {{ currentQuestion?.question }}</span>
                            <span>Antwort: {{ currentQuestion?.answer }}</span>
                        </ClientOnly>
                        <button @click="resetSelectedQuestion()">reset selected Question</button>
                    </div>
                </div>
            </div>
            <div class="flex gap-10">
                <div class="flex flex-col gap-2">
                    <h2 class="pb-3 text-2xl">Controlls</h2>
                    <div class="flex flex-wrap gap-3">
                        <button @click="initialQuiz">Lade Quiz</button>
                        <button @click="initializeTeams">Lade Teams</button>
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <h2 class="pb-3 text-2xl">Team Controlls</h2>
                    <ClientOnly>
                        <span>Team an der Reihe: {{ activeTeam?.name }}</span>
                    </ClientOnly>
                    <div class="flex flex-wrap gap-3">
                        <button @click="setActiveTeamOrNext(0)">setFirst Team</button>
                        <button @click="setActiveTeamOrNext()">next Team</button>
                    </div>
                    <div>
                        <label>Manuel wählen: </label>
                        <TeamsPicker v-model="activeTeam" />
                    </div>
                </div>
            </div>
            <div class="flex gap-10">
                
                <div class="flex flex-col gap-2">
                    <h2 class="text-2xl">Punktevergabe</h2>
                    <div class="flex gap-2">
                        <TeamsPicker v-model="addPointsTeam" />
                        <input v-model="addPointsValue" type="number" />
                        <button @click="points('+')" class="text-xl">+</button>
                        <button @click="points('-')" class="text-xl">-</button>
                    </div>
                    <button @click="() => {resetPoints(); resetPoints}">reset ALL points</button>
                </div>
                <div class="flex flex-col gap-2">
                    <h2 class="text-2xl">Punktestand</h2>
                    <ClientOnly>
                        <table>
                            <tbody>
                                <tr>
                                    <th class=" text-left">Team</th>
                                    <th class=" text-left">Punkte</th>
                                </tr>
                                <tr v-for="team in teams">
                                    <td>{{ team.name }}</td>
                                    <td>{{ team.points }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </ClientOnly>
                </div>
                
            </div>
            <div>
                <h2 class="pb-3 text-2xl">Navigation</h2>
                <div class="flex gap-2">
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
    import { type Board, type Team } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams, activeTeam, buzzerdTeam } = storeToRefs(teamsStore);
    const { initializeTeams, resetPoints, addPoints, substractPoints } = teamsStore;

    const quizStore = useQuizStore();
    const { activeBoard, quiz, currentQuestion } = storeToRefs(quizStore);
    const { initialQuiz, setActiveBoard, setCurrentQuestion } = quizStore;

    const addPointsValue = ref(currentQuestion.value?.points ?? 0);
    const addPointsTeam = ref<Team|undefined>(teams.value[0]);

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
        if(!addPointsTeam.value) return;
        mathematicalSymbol == '-' ? substractPoints(addPointsTeam.value?.name, addPointsValue.value) : addPoints(addPointsTeam.value?.name, addPointsValue.value)
    };

    const changeBoard = () => {
        if (!selectedBoard.value) return;
        setActiveBoard(selectedBoard.value?.name)
    }

    const selectQuestion = (questionId: string) => {
        //on Admin Board
        const success = setCurrentQuestion(questionId);
        if(success) {
            addPointsValue.value = currentQuestion.value?.points ?? 0;
            // addPointsTeam.value = active Team
        }
        //on Game Board
    }

    const resetSelectedQuestion = () => {
        addPointsValue.value = 0;
        setCurrentQuestion(undefined);
    };

    const setActiveTeamOrNext = (index?: number) => {
        if(index !== undefined) {
            activeTeam.value = teams.value[index];
            return;
        }

        const indexActiveTeam = teams.value.findIndex((team) => team.name === activeTeam.value?.name);
        if(indexActiveTeam < 0 || indexActiveTeam === teams.value.length-1) {
            activeTeam.value = teams.value[0];
            return;
        }

        //otherwise next Team
        activeTeam.value = teams.value[indexActiveTeam+1];
    } 

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>