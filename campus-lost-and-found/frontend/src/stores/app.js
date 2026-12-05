import { defineStore } from 'pinia';
import { ref } from 'vue';

/**
 * 全局应用状态（与用户身份状态分离）
 * 存放跨页面共享的 UI 全局状态：侧边栏折叠、主题色、全局加载态等。
 */
export const useAppStore = defineStore('app', () => {
  // 后台侧边栏是否折叠
  const sidebarCollapsed = ref(localStorage.getItem('sidebarCollapsed') === '1');
  // 全局主题色（与 global.css 中的 --brand 保持一致）
  const themeColor = ref('#4f46e5');
  // 全局加载态（页面级 loading 标识）
  const globalLoading = ref(false);

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value;
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed.value ? '1' : '0');
  }

  function setSidebarCollapsed(value) {
    sidebarCollapsed.value = value;
    localStorage.setItem('sidebarCollapsed', value ? '1' : '0');
  }

  function setGlobalLoading(value) {
    globalLoading.value = value;
  }

  return {
    sidebarCollapsed,
    themeColor,
    globalLoading,
    toggleSidebar,
    setSidebarCollapsed,
    setGlobalLoading,
  };
});
