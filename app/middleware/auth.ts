export default defineNuxtRouteMiddleware(async (to) => {
    const user = useCookie('auth');
    
    if(!user.value || !user.value.user) return navigateTo('/login');

    if(user.value.user == 'ArminAdmin') return;
    
    const userName = user.value.user.toLowerCase().replace(' ', '-');
    if(to.path.includes(userName)) return;
    return navigateTo(`/teams/${userName}`);
});