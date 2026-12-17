<template>
    <div class="flex flex-col gap-10 p-5 mainBG h-screen ">
        <div class="flex flex-col adminPanels">
            <ClientOnly>
                <div>Team Name: {{ team?.name }}</div>
                <div>Team Punkte: {{ team?.points }}</div>
                <div>websocketstatus: {{ status }}</div>
            </ClientOnly>
        </div>
        
        <button :disabled="disableBuzzer ? true : false" @click="buzz()" class="text-5xl">BUZZ</button>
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
            send(`${WebsocketMsg.CONNECT}; ${team.value?.name}`)
        },
        onDisconnected(ws) {
            send(`${WebsocketMsg.DISCONNECT}; ${team.value?.name}`)
        },
    });

    const buzz = () => {
        send(`${WebsocketMsg.BUZZED};${team.value?.name}`)
    }

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>