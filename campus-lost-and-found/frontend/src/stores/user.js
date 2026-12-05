import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as apiLogin, getProfile } from '@/api/auth';

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '');
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'));

  const role = computed(() => userInfo.value?.role || '');
  const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.username || '');
  const isLogin = computed(() => !!token.value);
  const isAdmin = computed(() => role.value === 'admin');

  async function login(form) {
    const { data } = await apiLogin(form);
    token.value = data.token;
    userInfo.value = data.userInfo;
    localStorage.setItem('token', data.token);
    localStorage.setItem('userInfo', JSON.stringify(data.userInfo));
  }

  async function fetchProfile() {
    if (!token.value) return;
    try {
      const { data } = await getProfile();
      userInfo.value = data;
      localStorage.setItem('userInfo', JSON.stringify(data));
    } catch (e) {
      logout();
    }
  }

  function logout() {
    token.value = '';
    userInfo.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
  }

  return { token, userInfo, role, nickname, isLogin, isAdmin, login, fetchProfile, logout };
});
