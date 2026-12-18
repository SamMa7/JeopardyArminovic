<template>
    <div class="flex h-screen mainBG">

        <div class="flex flex-col gap-10 p-5 w-3/4">
            <div class="grid grid-cols-3 gap-8">
                <div class=" col-span-2 gap-3">
                    <GameBoard :admin="true" @select-question="(question) => selectQuestion(question)"/>
                </div>
                <div class="panel justify-between col-span-1">
                    <div class="flex flex-col gap-2 h-full">
                        <div>
                            <h2 class="pr-3 float-left">Board Wählen:</h2>
                            <select v-model="activeIndex">
                                <option v-for="(board, _index) in quiz" :value="_index">{{ board.name }}</option>
                            </select>
                        </div>
                        <h2>Aktive Frage</h2>
                        <span>Category: {{ currentQuestion?.category }}</span>
                        <div class="h-full">
                            <div class="h-1/2">Frage: {{ currentQuestion?.question }}</div>
                            <div class="h-1/2">Antwort: {{ currentQuestion?.answer }}</div>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-x-4 gap-y-2">
                        <button @click="resetSelectedQuestion()">Frage zurücksetzen</button>
                        <button @click="send(WebsocketMsg.SHOWANSWER)">Antwort anzeigen</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};right`)">richtig beantwortet</button>
                        <button @click="send(`${WebsocketMsg.ANSWERED};wrong`)">flasch beantwortet</button>
                    </div>
                </div>
                
                <div class="panel col-span-1">
                    <h2 lass="pb-2">Team Controlls</h2>
                    <span>an der Reihe: <TeamsPicker v-model="activeTeam" /></span>
                    <div class="flex flex-wrap gap-x-4 gap-y-2">
                        <button @click="setActiveTeam(undefined)">Aktive Team zurücksetzen</button>
                        <button @click="setActiveTeam(0)">erstes Team aktiv setzen</button>
                        <button @click="setNextActiveTeam(true)">nächstes Team</button>
                        <button @click="setNextActiveTeam(false)">vorheriges Team</button>
                    </div>
                </div>

                <div class="panel col-span-1">
                    <h2 lass="pb-2">Punktevergabe</h2>
                    <div class="flex gap-1">
                        <TeamsPicker v-model="addPointsTeam" />
                        <input v-model="addPointsValue" type="number" />
                        <button @click="points('+')" class="text-xl">+</button>
                        <button @click="points('-')" class="text-xl">-</button>
                    </div>
                    <button @click="resetAllpoints()">ALLE punkte zurücksetzen</button>
                </div>

                <div class="panel col-span-1">
                    <h2 class="pb-2">Buzzer</h2>
                    <span>als erstes gebuzzert: {{ buzzedTeam?.name }}</span>
                    <span>Buzzer: {{ disableBuzzer ? 'disabled' : 'active' }}</span>
                    <div class="flex flex-wrap gap-x-4 gap-y-2">
                        <button @click="setBuzzedTeam(undefined)">Buzzed Team zurücksetzen</button>
                        <button @click="setBuzzer(true)">Buzzer deaktivieren</button>
                        <button @click="setBuzzer(false)">Buzzer aktivieren</button>
                    </div>
                </div>
        
                <div class="panel col-span-1">
                    <h2 class="pb-2">Einzel Nachladen</h2>
                    <div class="flex flex-wrap gap-x-4 gap-y-2">
                        <button @click="initialQuiz">Lade Quiz neu</button>
                        <button @click="initializeTeams">Lade Teams neu</button>
                    </div>
                </div>

                <div class="panel col-span-1">
                    <h2 class="pb-2">Andere</h2>
                    <button @click="logout()">Logout</button>
                </div>
            </div>
        </div>
        <div class="flex flex-col gap-5 p-5 w-1/4">
            <div class="grid grid-cols-2 gap-5">
                <div class="panel col-span-1">
                    <h2 class="pb-2"">Punktestand</h2>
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
                </div>
                <div class="panel col-span-1">
                    <h2 class="pb-2">Navigation</h2>
                    <div class="flex gap-2 flex-wrap">
                        <nuxt-link to="/" target="_blank" class="button" >Zum Spiel</nuxt-link>
                        <nuxt-link v-for="team in teams" :to="`/teams/${team.name.toLowerCase().replace(' ','-')}`" target="_blank" class="button">{{ team.name }}</nuxt-link>
                    </div>
                </div>
            </div>
            <div class="panel size-full">
                <div class="flex gap-5 items-center">
                    <button @click="messages = []">Nachrichten Leeren</button>
                    status: {{ wsStatusToString(status) }}
                </div>

                <div class="h-full max-h-full overflow-scroll overflow-x-hidden flex flex-col gap-y-2">
                    <div v-for="message in messages"> {{ message }} </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
    import { useWebSocket } from '@vueuse/core'
    import TeamsPicker from '~/components/teamsPicker.vue';
    import { wsStatusToString } from '~/util/helper';
    import { WebsocketMsg } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams, activeTeam, buzzedTeam, disableBuzzer } = storeToRefs(teamsStore);
    const { initializeTeams, resetPoints, setBuzzedTeam, setActiveTeam, setNextActiveTeam, updateTeamPoints, getTeamByName } = teamsStore;

    const quizStore = useQuizStore();
    const { activeIndex, quiz, currentQuestion } = storeToRefs(quizStore);
    const { initialQuiz, setCurrentQuestion } = quizStore;

    const authStore = useAuthStore();
    const { logout } = authStore;

    const addPointsValue = ref(currentQuestion.value?.points ?? 0);
    const addPointsTeam = ref(buzzedTeam.value ?? activeTeam.value ?? teams.value[0]);

    const messages = ref<string[]>([]);
    const { status, send, open, close } = useWebSocket(`/ws/websocket`, {
        async onMessage(ws, event) {
            const message = event.data;
            const values = message.replace(' ', '').split(';');

            const timeString = useDateFormat(useNow(), 'HH:mm:ss', {locales: 'de'});

            switch (values[0] as WebsocketMsg) {
                case WebsocketMsg.CONNECT:
                    // CONNECT;{path};{user}
                    messages.value.push(`${timeString.value}: ${values[2]} ist mit /${values[1]} verbunden`);
                    if(values[1] != values[2]) return;
                    const teamObject = await getTeamByName(values[2]);
                    // TEAMUPDATE;{TeamName};{TeamPoints};{Buzzer}
                    send(`${WebsocketMsg.TEAMUPDATE};${values[2]};${teamObject?.points};${disableBuzzer.value}`);
                    return;
                case WebsocketMsg.DISCONNECT:
                    // DISCONNECT;{path};{user}
                    messages.value.push(`${timeString.value}: ${values[2]} ist von /${values[1]} disconnected`);
                    return;
                case WebsocketMsg.BUZZED:
                    // BUZZED;{TeamName}
                    messages.value.push(`${timeString.value}: ${values[1]} hat gebuzzert!`);
                    const success = await setBuzzedTeam(values[1]);
                    if(success) disableBuzzer.value = true;
                    send(WebsocketMsg.DEACTIVATE);
                    return;
                default:
                    console.log(values);
            }
        },
    });
    
    const points = async (mathematicalSymbol: '+' | '-') => {
        if(!addPointsTeam.value) return;
        const teamCheck = await updateTeamPoints(addPointsTeam.value.name, addPointsValue.value, mathematicalSymbol)
        // TEAMUPDATE;{TeamName};{TeamPoints};{Buzzer}
        send(`${WebsocketMsg.TEAMUPDATE};${teamCheck?.name};${teamCheck?.points};${disableBuzzer.value}`);
    };

    const resetAllpoints = () => {
        resetPoints();
        send(`${WebsocketMsg.RESETPOINTS}`);
    }

    const selectQuestion = (questionId: string) => {
        //on Admin Board
        const success = setCurrentQuestion(questionId);
        if(success && currentQuestion.value) {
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

    const setBuzzer = (disable: boolean) => {
        disableBuzzer.value = disable;
        send(disable ? WebsocketMsg.DEACTIVATE : WebsocketMsg.ACTIVATE)
    }

    onMounted(() => {
        if(!quiz.value.length) initialQuiz();
        open();
    })
    onUnmounted(() => {
        close();
    })

    watch(
        [activeTeam, buzzedTeam],
        () => {
            if(buzzedTeam.value) {
                addPointsTeam.value = buzzedTeam.value;
                return;
            }
            if(activeTeam.value) {
                addPointsTeam.value = activeTeam.value;
                return;
            }
            addPointsTeam.value = teams.value[0];
        }
    )
</script>