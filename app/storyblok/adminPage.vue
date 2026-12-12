<template>
    <div class="flex h-screen overflow-hidden">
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
                        <GameBoard :admin="true" @select-question="(question) => selectQuestion(question)" class=" max-w-[500px]"/>
                    </div>
                    <div class="flex flex-col gap-2"> 
                        <h2 class="text-2xl">Team</h2>
                        
                        <span>Team als erstes gebuzzert: {{ buzzedTeam?.name }}</span>
                        <span>Buzzer: {{ disableBuzzer ? 'disabled' : 'active' }}</span>
                        <div class="flex gap-3">
                            <button @click="setBuzzedTeam(undefined)">reset Buzzed Team</button>
                            <button @click="() => disableBuzzer = true">disable Buzzer</button>
                            <button @click="() => disableBuzzer = false">activate Buzzer</button>
                        </div>
            
                        <h2 class="text-2xl">Aktive Frage</h2>
                        <ClientOnly>
                            <span>Category: {{ currentQuestion?.category }}</span>
                            <span>Frage: {{ currentQuestion?.question }}</span>
                            <span>Antwort: {{ currentQuestion?.answer }}</span>
                        </ClientOnly>
                        <button @click="resetSelectedQuestion()">reset selected Question</button>
                        <button @click="send(WebsocketMsg.SHOWANSWER)">Show Answer</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};right`)">Right</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};wrong`)">wrong</button>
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
                        <button @click="setActiveTeam(undefined)">reset Active Team</button>
                        <button @click="setActiveTeam(0)">setFirst Team</button>
                        <button @click="setNextActiveTeam(true)">next Team</button>
                        <button @click="setNextActiveTeam(false)">previous Team</button>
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
            <div class="h-full max-h-full overflow-scroll overflow-x-hidden">
                <div v-for="message in messages"> {{ message }} </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
    import { useWebSocket } from '@vueuse/core'
    import TeamsPicker from '~/components/teamsPicker.vue';
    import { WebsocketMsg, type Board, type Team } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams, activeTeam, buzzedTeam, disableBuzzer } = storeToRefs(teamsStore);
    const { initializeTeams, resetPoints, addPoints, substractPoints, setBuzzedTeam, setActiveTeam, setNextActiveTeam } = teamsStore;

    const quizStore = useQuizStore();
    const { activeBoard, quiz, currentQuestion } = storeToRefs(quizStore);
    const { initialQuiz, setActiveBoard, setCurrentQuestion } = quizStore;

    const addPointsValue = ref(currentQuestion.value?.points ?? 0);
    const addPointsTeam = ref<Team|undefined>(buzzedTeam.value ?? teams.value[0]);

    const selectedBoard = ref<Board|undefined>(activeBoard.value);

    const messages = ref<string[]>([]);
    const toTimeString = (time: number) => {
        return String(time).padStart(2, '0')
    }
    const { status, send, open, close } = useWebSocket(`/ws/websocket`, {
        onMessage(ws, event) {
            const message = event.data;

            const timestamp = new Date(event.timeStamp);
            const timeString = `${toTimeString(timestamp.getHours())}:${toTimeString(timestamp.getMinutes())}:${toTimeString(timestamp.getSeconds())}`
            messages.value.push(`${timeString}: ${message}`);
            
            const values = message.replace(' ', '').split(';');

            if(values[0] != WebsocketMsg.BUZZED || disableBuzzer.value) return;
            const success = setBuzzedTeam(values[1]);
            if(success) {
                addPointsTeam.value = buzzedTeam.value;
                disableBuzzer.value = true;
            }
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
        if(success && currentQuestion.value) {
            addPointsValue.value = currentQuestion.value.points ?? 0;
        }
        console.log(currentQuestion.value)
        //on Game Board
        send(WebsocketMsg.OPENQUESTION);
    }

    const resetSelectedQuestion = () => {
        send(WebsocketMsg.RESETQUESTION);
        addPointsValue.value = 0;
        setCurrentQuestion(undefined);
    };

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>