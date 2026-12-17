<template>
    <div class="flex flex-col gap-10 p-5 mainBG h-screen items-center justify-center">
        <div class="panel w-fit">
            <h1 class="text-center">Login</h1>
            <div class="grid grid-cols-2 gap-y-2">
                <label>Username: </label>
                <input v-model="user">
                <label>password: </label>
                <input type="password"" v-model="password">
            </div>
            <button class="self-center" @click="tryLogIn()">login</button>
            <div v-if="errorText" class=" text-red-700">
                {{ errorText }}
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { errorType } from '~/util/types';

const authStore = useAuthStore();
const { login } = authStore;

const user = ref();
const password = ref();

const error = ref<(errorType|undefined)>();
const errorText = ref();

const tryLogIn = async () => {
    if(!password.value) error.value = 'password';
    if(!user.value) error.value = error.value == 'password' ? 'booth' : 'username';

    if(error.value) {
        errorText.value = error.value == 'booth' ? 'password und username dürfen nicht leer sein' : `${error.value} darf nicht leer sein`;
        return;
    }

    const check = await login(user.value, password.value);

    if(!check.login) {
        error.value = check.reason || undefined;
        if(error.value == 'server' || !error.value) errorText.value = 'etwas ist schiefgelaufen';
        if(error.value == 'password' || error.value == 'username') errorText.value = `${error.value} ist falsch`;
        return;
    }

    if(!check.team) {
        navigateTo('/');
        return;
    };
    navigateTo(check.team == 'ArminAdmin' ? '/admin' : `teams/${check.team.toLowerCase().replace(' ','-')}`);
};

</script>