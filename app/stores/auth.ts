import { defineStore } from 'pinia'
import type { errorType } from '~/util/types';

export const useAuthStore = defineStore('auth', () => {
    const user = ref<string | undefined | 'ArminAdmin'>();

    const getPasswords = async () => {
        const storyblokApiToken = useRuntimeConfig().public.storyblokApiToken;
        const response = await $fetch('https://api.storyblok.com/v2/cdn/stories?content_type=team&token=' + storyblokApiToken);
        const teams = response.stories.map((story) => {
            return {
                name: story.content.teamName,
                password: story.content.password,
            }
        }) as {name: string, password: string}[];
        return teams;
    }

    const login = async (userName: string, userPassword: string): Promise<{ login: boolean; reason?: errorType; team?: 'ArminAdmin' | string; }> => {
        const { basicAuthUser, basicAuthPassword } = useRuntimeConfig().public;
        console.log(basicAuthUser);
        console.log(userName);

        if(userName == basicAuthUser) {
            if(basicAuthPassword !== userPassword) return {login: false, reason: 'password'};
            user.value = 'ArminAdmin';
            return {login: true, team: 'ArminAdmin'};
        }

        const teams = await getPasswords();

        if(!teams.length) return {login: false, reason: 'server'}; 

        const team = teams.find((team) => team.name == userName);

        if(!team) return {login: false, reason: 'username'};
        if(team.password !== userPassword) return {login: false, reason: 'password'};

        user.value = team.name;
        return {login: true, team: team.name};
    };

    const logout = () => {
        user.value = undefined;
        navigateTo('/login');
    };

    return {user, login, logout};
}, {
    persist: {storage: piniaPluginPersistedstate.cookies()},
    share: {enable: true}
});
