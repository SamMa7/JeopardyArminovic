<template>
    <select v-model="model">
        <option v-for="team in teams" :value="team">{{ team.name }}</option>
    </select>
</template>

<script setup lang="ts">
    const teamsStore = useTeamsStore();
    const { teams } = storeToRefs(teamsStore);

    const model = defineModel<Team|undefined>();
</script>