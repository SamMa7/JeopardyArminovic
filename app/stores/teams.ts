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

    const setActiveTeamOrNext = (index?: number) => {
        if(index !== undefined) {
            activeTeam.value = teams.value[index];
            return;
        }
        const indexActiveTeam = teams.value.findIndex((team) => team.name === activeTeam.value?.name);
        if(indexActiveTeam < 0 || indexActiveTeam === teams.value.length-1) {
            activeTeam.value = teams.value[0];
            return;
        }
        //otherwise next Team
        activeTeam.value = teams.value[indexActiveTeam+1];
    } 

    const resetPoints = () => {
        teams.value = teams.value.map((team) => {
            return {
                ...team,
                points: 0,
            }
        })
    };

    return {teams, activeTeam, buzzedTeam, disableBuzzer, initializeTeams, getTeamByName, addPoints, substractPoints, setBuzzedTeam, setActiveTeamOrNext, resetPoints};
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: true}
});
