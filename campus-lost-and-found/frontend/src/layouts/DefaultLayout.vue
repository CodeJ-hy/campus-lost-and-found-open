<template>
  <div class="layout">
    <header class="navbar">
      <div class="nav-inner">
        <div class="logo" @click="$router.push('/')">
          <span class="logo-icon">🎒</span>
          <span class="logo-text">校园失物招领</span>
        </div>
        <el-menu mode="horizontal" :default-active="activeMenu" router class="nav-menu" :ellipsis="false">
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/publish" v-if="userStore.isLogin">发布信息</el-menu-item>
          <el-menu-item index="/my/items" v-if="userStore.isLogin">我的发布</el-menu-item>
          <el-menu-item index="/my/claims" v-if="userStore.isLogin">我的认领</el-menu-item>
          <el-menu-item index="/admin/dashboard" v-if="userStore.isAdmin">后台管理</el-menu-item>
        </el-menu>
        <div class="nav-right">
          <template v-if="userStore.isLogin">
            <el-dropdown @command="onCommand">
              <span class="user-info">
                <el-avatar :size="32" :src="userStore.userInfo?.avatar">{{ userStore.nickname.charAt(0) }}</el-avatar>
                <span class="nickname">{{ userStore.nickname }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                  <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button type="primary" plain @click="$router.push('/login')">登录</el-button>
            <el-button type="primary" @click="$router.push('/register')">注册</el-button>
          </template>
        </div>
      </div>
    </header>

    <main class="main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="footer">
      <p>© 2024 校园失物招领系统 · Vue3 + Express + MySQL 课程作品</p>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessageBox } from 'element-plus';
import { useUserStore } from '@/stores/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const activeMenu = computed(() => {
  if (route.path.startsWith('/my')) return '/my/items';
  if (route.path.startsWith('/item')) return '/';
  return route.path;
});

function onCommand(cmd) {
  if (cmd === 'profile') router.push('/profile');
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning' }).then(() => {
      userStore.logout();
      router.push('/');
    }).catch(() => {});
  }
}
</script>

<style scoped>
.layout { min-height: 100vh; display: flex; flex-direction: column; }
.navbar { background: #fff; box-shadow: var(--shadow); position: sticky; top: 0; z-index: 100; }
.nav-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; gap: 24px; padding: 0 20px; height: 64px; }
.logo { display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 700; font-size: 18px; color: var(--brand); }
.logo-icon { font-size: 24px; }
.nav-menu { flex: 1; border-bottom: none; }
.nav-right { display: flex; align-items: center; gap: 12px; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.nickname { font-size: 14px; }
.main { flex: 1; }
.footer { text-align: center; color: var(--text-muted); font-size: 13px; padding: 20px; border-top: 1px solid var(--border); background: #fff; }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
