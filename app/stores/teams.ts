import { defineStore } from 'pinia'
import type { Team } from '~/util/types';

export const useTeamsStore = defineStore('teams', () => {
    const teams = ref<Team[]>([]);

    const buzzedTeam = ref<Team | undefined>();
    const activeTeam = ref<Team | undefined>();
    const disableBuzzer = ref<Boolean>();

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

            activeTeam.value = teams.value[0];
            buzzedTeam.value = undefined;
            disableBuzzer.value = false;
        } catch (e) {
            console.log(e)
        }
    };

    const getTeamByName = (teamName: string) => {
        return teams.value.find((team) => team.name === teamName);
    }

    const addPoints = (teamName: string, points: number) => {
        const team = getTeamByName(teamName);
        if(!team) return;
        team.points = team.points + points;
        
    }

    const substractPoints = (teamName: string, points: number) => {
        const team = getTeamByName(teamName);
        if(!team) return;
        team.points = team.points - points;
    }

    const setBuzzedTeam = (teamName: string| undefined) => {
        if(teamName === undefined) {
            buzzedTeam.value = undefined;
            return false;
        }

        const team = getTeamByName(teamName);
        if(!team) return false;
        buzzedTeam.value = team;
        return true;
    }

    const setActiveTeam = (index?: number | undefined) => {
        if(index === undefined) {
            activeTeam.value = undefined;
        }

        if(index !== undefined) {
            activeTeam.value = teams.value[index];
            return;
        }
    };

    const setNextActiveTeam = (forwards: boolean) => {
        const indexActiveTeam = teams.value.findIndex((team) => team.name === activeTeam.value?.name);
        const newIndex = forwards ? indexActiveTeam+1 : indexActiveTeam-1;

        if(newIndex >= teams.value.length) {
            activeTeam.value = teams.value[0];
            return;
        }
        if(newIndex < 0) {
            activeTeam.value = teams.value[teams.value.length-1];
            return;
        }
        
        activeTeam.value = teams.value[newIndex];
    }; 

    const resetPoints = () => {
        teams.value = teams.value.map((team) => {
            return {
                ...team,
                points: 0,
            }
        })
    };

    return {teams, activeTeam, buzzedTeam, disableBuzzer, initializeTeams, getTeamByName, addPoints, substractPoints, setBuzzedTeam, setActiveTeam, setNextActiveTeam, resetPoints};
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: true}
});
