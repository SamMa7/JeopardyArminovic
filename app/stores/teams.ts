import { defineStore } from 'pinia'
import type { Team } from '~/util/types';

export const useTeamsStore = defineStore('teams', () => {
    const teams = ref<Team[]>([]);

    const buzzerdTeam = ref<Team | undefined>();
    const activeTeam = ref<Team | undefined>();

    const initializeTeams = async () => {
        const storyblokApiToken = useRuntimeConfig().public.storyblokApiToken;

        try{
            const response = await $fetch('https://api.storyblok.com/v2/cdn/stories?content_type=team&token=' + storyblokApiToken);
            console.log(response)
            teams.value = response.stories.map((story) => {
                return {
                    name: story.content.teamName,
                    password: story.content.password,
                    points: 0,
                }
            });
        } catch (e) {
            console.log(e)
        }
    };

    const addPoints = (teamName: string, points: number) => {
        const team = teams.value.find((team) => team.name === teamName);
        if(!team) return;
        team.points = team.points + points;
        
    }
    const substractPoints = (teamName: string, points: number) => {
        const team = teams.value.find((team) => team.name === teamName);
        if(!team) return;
        team.points = team.points - points;

    }
    const resetPoints = () => {
        teams.value = teams.value.map((team) => {
            return {
                ...team,
                points: 0,
            }
        })
    };

    return {teams, activeTeam, buzzerdTeam, initializeTeams, addPoints, substractPoints, resetPoints};
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: true}
});
