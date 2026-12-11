<template>
    <div class="flex flex-col gap-10 p-5">
        <div class="flex flex-col">
            <div>Team Name: {{ team?.name }}</div>
            <div>Team Punkte: {{ team?.points }}</div>
            <div>websocketstatus: {{ status }}</div>
        </div>
        
        <button :disabled="disableBuzzer ? true : false" @click="click()">BUZZ</button>
    </div>
</template>

<script setup lang="ts">
import { WebsocketMsg } from '~/util/types';

    const {blok} = defineProps({blok: Object});

    const teamsStore = useTeamsStore();
    const { disableBuzzer } = storeToRefs(teamsStore);
    const { getTeamByName } = teamsStore;

    const team = ref(getTeamByName(blok?.teamName));

    const { status, send, open, close } = useWebSocket(`/ws/websocket`, {
        onConnected(ws) {
            send(`Team ${team.value?.name} ist Connected`)
        },
        onDisconnected(ws) {
            send(`Team ${team.value?.name} ist Disconnected`)
        },
    });

    const click = () => {
        send(`${WebsocketMsg.BUZZED};${team.value?.name}`)
    }

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>