export default defineNuxtRouteMiddleware(async (to) => {
    const user = useCookie('auth');
    
    if(!user.value) return navigateTo('/login');

    if(user.value.user == 'Admin') return;
    
    const userName = user.value.user.toLowerCase().replace(' ', '-');
    if(to.path.includes(userName)) return;
    return navigateTo(`/teams/${userName}`);
});