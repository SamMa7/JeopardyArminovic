<template>
    <ClientOnly>
        <select v-model="model">
            <option v-for="team in teams" :value="team">{{ team.name }}</option>
        </select>
    </ClientOnly>
</template>

<script setup lang="ts">
    import type { Team } from '~/util/types';

    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);
    const {initializeTeams} = teamsStore;

    const model = defineModel<Team|undefined>();

    onMounted(() => {
        if(!teams.value.length) initializeTeams();
    })
</script>