<template>
    <div class="flex flex-col gap-10 p-5 mainBG h-screen">
        <div class="panel flex-row justify-between">
            <div class="w-fit flex flex-col gap-2">
                <span>Name: {{ team?.name }}</span>
                <span>Punkte: {{ team?.points }}</span>
                <span>status: {{ wsStatusToString(status) }}</span>
            </div>
            <button class="size-fit" @click="logout()">Logout</button>
        </div>
        
        <button :disabled="disableBuzzer ? true : false" @click="buzz()" class="text-5xl self-center">BUZZ</button>
    </div>
</template>

<script setup lang="ts">
import { wsStatusToString } from '~/util/helper';
import { WebsocketMsg } from '~/util/types';

    const {blok} = defineProps({blok: Object});

    const authStore = useAuthStore();
    const { user } = storeToRefs(authStore);
    const { logout } = authStore;

    const teamsStore = useTeamsStore();
    const { disableBuzzer } = storeToRefs(teamsStore);
    const { getTeamByName, updateTeamPoints, resetPoints} = teamsStore;

    const team = ref(await getTeamByName(blok?.teamName));

    const { status, send, open, close } = useWebSocket(`/ws/websocket`, {
        onConnected(ws) {
            send(`${WebsocketMsg.CONNECT};${team.value?.name};${user.value}`)
        },
        onDisconnected(ws) {
            send(`${WebsocketMsg.DISCONNECT};${team.value?.name};${user.value}`)
        },
        async onMessage(ws, event) {
            const message = event.data;
            const values = message.replace(' ', '').split(';');

            switch (values[0] as WebsocketMsg) {
                case WebsocketMsg.ACTIVATE:
                    disableBuzzer.value = false;
                    return;
                case WebsocketMsg.DEACTIVATE:
                    disableBuzzer.value = true;
                    return;
                case WebsocketMsg.TEAMUPDATE:
                    // TEAMUPDATE;{TeamName};{TeamPoints};{Buzzer}
                    const teamName = values[1];
                    const teamPoints = Number(values[2]);
                    const buzzer = values[3] == 'true';
                    updateTeamPoints(teamName, teamPoints);
                    disableBuzzer.value = buzzer;
                    return;
                case WebsocketMsg.RESETPOINTS:
                    resetPoints()
                    return;
                default:
                    console.log(values);
            }
        },
    });

    const buzz = () => {
        send(`${WebsocketMsg.BUZZED};${user.value}`)
    }

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>