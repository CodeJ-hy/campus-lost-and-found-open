import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

const LS_TOKEN = 'campus_lost_token';
const LS_USER  = 'campus_lost_user';

export const useUserStore = defineStore('user', () => {
  const token    = ref(localStorage.getItem(LS_TOKEN) || '');
  const userInfo = ref(JSON.parse(localStorage.getItem(LS_USER) || 'null'));

  const role    = computed(() => userInfo.value?.role || '');
  const isLogin = computed(() => !!token.value);
  const isAdmin = computed(() => role.value === 'admin');

  function setAuth(t, info) {
    token.value    = t;
    userInfo.value = info;
    localStorage.setItem(LS_TOKEN, t);
    localStorage.setItem(LS_USER, JSON.stringify(info));
  }

  function logout() {
    token.value    = '';
    userInfo.value = null;
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
  }

  return { token, userInfo, role, isLogin, isAdmin, setAuth, logout };
});
