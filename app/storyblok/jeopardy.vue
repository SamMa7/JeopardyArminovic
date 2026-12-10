<template>
    <ClientOnly>
        <div class="h-screen flex flex-col max-w-screen">
            <div class="px-5 py-3">
                <h1 class="text-3xl">Arminovic Jeopardy</h1>
                <h2>{{ activeBoard?.name }}</h2>
            </div> 
            <div :class="`grid grid-cols-${activeBoard?.categories.length} gap-4 grow bg-blue-600 px-5 py-3`">
                <div v-for="category in activeBoard?.categories" class="col-span-1">
                    <Category :category="category" :questionCols="highestQuestionCount"/>
                </div>
            </div>
            <div class="h-64 bg-green-500 py-3 px-5 flex w-screen justify-between">
                <div v-for="(_, index) in Array(Number(teams.length+1))" class="bg-white aspect-video" >
                    <div v-if="index && teams.length && teams[index-1]">
                        {{ teams[index-1]?.name }}
                        {{ teams[index-1]?.points }}
                    </div>
                    
                </div>
            </div>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
    import Category from '~/storyblok/category.vue';
    import { WebsocketMsg } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);
    const { resetPoints, addPoints, substractPoints} = teamsStore;

    const quizStore = useQuizStore();
    const { activeBoard } = storeToRefs(quizStore);
    const { setActiveBoard } = quizStore

    const highestQuestionCount = computed(() => {
        var count = 0;
        activeBoard.value?.categories.forEach((category: { questions: string | any[]; }) => {
            if(category.questions.length > count) count = category.questions.length;
        });
        return count;
    });

    const {open, close, send} = useWebSocket(`/ws/websocket`, {
        onConnected(ws) {
            send(`Quiz ist Connected`)
        },
        onDisconnected(ws) {
            send(`Quiz ist Disconnected`)
        },
        onMessage(ws, event) {
            const message = event.data;
            console.log('Message: ', message);
            const values = message.replace(' ', '').split(';');

            switch (values[0] as WebsocketMsg) {
                case WebsocketMsg.RESET:
                    resetPoints();
                    return;
                case WebsocketMsg.MINUS:
                    substractPoints(values[1], Number(values[2]));
                    return;
                case WebsocketMsg.PLUS:
                    addPoints(values[1], Number(values[2]));
                    return;
                case WebsocketMsg.CHANGEBOARD:
                    setActiveBoard(values[1]);
                    return;
                default:
                    console.log(values);
            }
        },
    });

    onMounted(() => {
        open()
    })
    onUnmounted(() => {
        close();
    })
</script>
