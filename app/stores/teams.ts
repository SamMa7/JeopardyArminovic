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
            teams.value = response.stories.map((story) => {
                return {
                    name: story.content.teamName,
                    points: 0,
                }
            }) as Team[];

            activeTeam.value = teams.value[0];
            buzzedTeam.value = undefined;
            disableBuzzer.value = false;
        } catch (e) {
            console.log(e)
        }
    };

    const getTeamByName = async (teamName: string) => {
        if(!teams.value.length) await initializeTeams();
        return teams.value.find((team) => team.name === teamName);
    }

    const updateTeamPoints = async (teamName: string, points: number, mathematicalSymbol?: '+'|'-') => {
        const team = await getTeamByName(teamName);
        if(!team) return;

        if(!mathematicalSymbol) {
            team.points = points;
            return team;
        }
        team.points =  mathematicalSymbol == '-' ? team.points - points : team.points + points;
        return team;
    }

    const setBuzzedTeam = async (teamName: string| undefined) => {
        if(teamName === undefined) {
            buzzedTeam.value = undefined;
            return false;
        }

        const team = await getTeamByName(teamName);
        if(!team) return false;
        buzzedTeam.value = team;
        return true;
    }

    const setActiveTeam = (index?: number | undefined) => {
        if(index === undefined) {
            activeTeam.value = undefined;
            return;
        }
        activeTeam.value = teams.value[index];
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
        teams.value.forEach(team => team.points = 0);
    };

    return {teams, activeTeam, buzzedTeam, disableBuzzer, initializeTeams, getTeamByName, setBuzzedTeam, setActiveTeam, setNextActiveTeam, resetPoints, updateTeamPoints};
}, {
    persist: {storage: piniaPluginPersistedstate.localStorage()},
    share: {enable: false}
});
