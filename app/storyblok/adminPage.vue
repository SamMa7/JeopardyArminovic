<template>
    <div class="flex h-screen overflow-hidden mainBG">

        <div class="flex flex-col gap-10 p-5 w-3/4">
            <div class="grid grid-cols-3 gap-5">
                <div class=" col-span-2 gap-3">
                    <GameBoard :admin="true" @select-question="(question) => selectQuestion(question)"/>
                </div>
                <div class="adminPanels justify-between col-span-1">
                    <div class="flex flex-col gap-1 h-full">
                        <div>
                            <ClientOnly>
                                <label class="pr-3">Board Wählen:</label>
                                <select v-model="activeBoard">
                                    <option v-for="board in quiz" :value="board">{{ board.name }}</option>
                                </select>
                            </ClientOnly>
                        </div>
                        <h2 class="text-2xl">Aktive Frage</h2>
                        <ClientOnly>
                            <span>Category: {{ currentQuestion?.category }}</span>
                            <div class="h-full">
                                <div class="h-1/2">Frage: {{ currentQuestion?.question }}</div>
                                <div class="h-1/2">Antwort: {{ currentQuestion?.answer }}</div>
                            </div>
                        </ClientOnly>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button @click="resetSelectedQuestion()">reset Frage</button>
                        <button @click="send(WebsocketMsg.SHOWANSWER)">Antwort anzeigen</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};right`)">Right</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};wrong`)">wrong</button>
                    </div>
                </div>
                
                <div class="adminPanels col-span-1">
                    <h2 class="pb-2 text-2xl">Team Controlls</h2>
                    <ClientOnly>
                        <span>an der Reihe: <TeamsPicker v-model="activeTeam" /></span>
                    </ClientOnly>
                    <div class="flex flex-wrap gap-1">
                        <button @click="setActiveTeam(undefined)">reset Active Team</button>
                        <button @click="setActiveTeam(0)">setFirst Team</button>
                        <button @click="setNextActiveTeam(true)">next Team</button>
                        <button @click="setNextActiveTeam(false)">previous Team</button>
                    </div>
                </div>

                <div class="adminPanels col-span-1">
                    <h2 class="pb-2 text-2xl">Punktevergabe</h2>
                    <div class="flex gap-1">
                        <TeamsPicker v-model="addPointsTeam" />
                        <input v-model="addPointsValue" type="number" />
                        <button @click="points('+')" class="text-xl">+</button>
                        <button @click="points('-')" class="text-xl">-</button>
                    </div>
                    <button @click="() => {resetPoints(); resetPoints}">reset ALL points</button>
                </div>

                <div class="adminPanels">
                    <h2 class="text-2xl">Buzzer</h2>
                    <span>als erstes gebuzzert: {{ buzzedTeam?.name }}</span>
                    <span>Buzzer: {{ disableBuzzer ? 'disabled' : 'active' }}</span>
                    <div class="flex gap-3 flex-wrap">
                        <button @click="setBuzzedTeam(undefined)">reset Buzzed Team</button>
                        <button @click="() => disableBuzzer = true">disable Buzzer</button>
                        <button @click="() => disableBuzzer = false">activate Buzzer</button>
                    </div>
                </div>
        
                <div class="adminPanels">
                    <h2 class="text-2xl">Einzel Nachladen</h2>
                    <div class="flex gap-1">
                        <button @click="initialQuiz">Lade Quiz</button>
                        <button @click="initializeTeams">Lade Teams</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="flex flex-col gap-5 p-5 w-1/4">
            <div class="grid grid-cols-2 gap-5">
                <div class="adminPanels">
                    <h2 class="pb-3 text-2xl">Punktestand</h2>
                    <ClientOnly>
                        <table>
                            <tbody>
                                <tr class="px-1">
                                    <th class="px-1 text-left">Team</th>
                                    <th class="px-1 text-left">Punkte</th>
                                </tr>
                                <tr v-for="team in teams">
                                    <td class="px-1 text-left">{{ team.name }}</td>
                                    <td class="px-1 text-left">{{ team.points }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </ClientOnly>
                </div>
                <div class="adminPanels">
                    <h2 class="pb-3 text-2xl">Navigation</h2>
                    <div class="flex gap-1 flex-wrap">
                        <ClientOnly>
                            <nuxt-link to="/" target="_blank" class="button" >Zum Spiel</nuxt-link>
                            <nuxt-link v-for="team in teams" :to="`/teams/${team.name.toLowerCase().replace(' ','-')}`" target="_blank" class="button">{{ team.name }}</nuxt-link>
                        </ClientOnly>
                    </div>
                </div>
            </div>
            <div class="adminPanels size-full">
                <div class="flex gap-5 items-center">
                    <button @click="messages = []">clear Messages</button>
                    <ClientOnly>Websocket: {{ status }} </ClientOnly>
                </div>

                <div class="h-full max-h-full overflow-scroll overflow-x-hidden">
                    <div v-for="message in messages"> {{ message }} </div>
                </div>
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

    const selectQuestion = (questionId: string) => {
        //on Admin Board
        const success = setCurrentQuestion(questionId);
        if(success && currentQuestion.value) {
            console.log('test');
            addPointsValue.value = currentQuestion.value.points || 0;
        }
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


<!--


               
            </div>
            <div class="flex gap-10">
            
                
                
            </div>

-->