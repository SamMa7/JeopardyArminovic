<template>
    <div class="flex flex-col gap-10 p-5 mainBG h-screen ">
        <div class="panel flex-row justify-between">
            <div class="w-fit flex flex-col gap-2">
                <ClientOnly>
                    <span>Name: {{ team?.name }}</span>
                    <span>Punkte: {{ team?.points }}</span>
                    <span>status: {{ wsStatusToString(status) }}</span>
                </ClientOnly>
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
    const { logout } = authStore;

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