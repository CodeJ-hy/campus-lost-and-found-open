<template>
  <el-container class="admin-layout">
    <el-aside :width="appStore.sidebarCollapsed ? '64px' : '220px'" class="aside">
      <div class="brand" @click="$router.push('/')">
        <span>🎒</span><span v-if="!appStore.sidebarCollapsed">失物招领后台</span>
      </div>
      <el-menu :default-active="route.path" router class="side-menu" :collapse="appStore.sidebarCollapsed" background-color="#1f2937" text-color="#cbd5e1" active-text-color="#fff">
        <el-menu-item index="/admin/dashboard"><el-icon><DataLine /></el-icon><span>数据看板</span></el-menu-item>
        <el-menu-item index="/admin/audit"><el-icon><CircleCheck /></el-icon><span>内容审核</span></el-menu-item>
        <el-menu-item index="/admin/items"><el-icon><Goods /></el-icon><span>物品管理</span></el-menu-item>
        <el-menu-item index="/admin/users"><el-icon><User /></el-icon><span>用户管理</span></el-menu-item>
        <el-menu-item index="/admin/categories"><el-icon><Collection /></el-icon><span>分类管理</span></el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button text :icon="appStore.sidebarCollapsed ? Expand : Fold" @click="appStore.toggleSidebar()" />
          <span>后台管理系统</span>
        </div>
        <div class="header-right">
          <el-button text @click="$router.push('/')">返回前台</el-button>
          <el-dropdown @command="onCommand">
            <span class="user-info">
              <el-avatar :size="28">{{ userStore.nickname.charAt(0) }}</el-avatar>
              <span>{{ userStore.nickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { ElMessageBox } from 'element-plus';
import { Fold, Expand } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import { useAppStore } from '@/stores/app';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const appStore = useAppStore();

function onCommand(cmd) {
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning' }).then(() => {
      userStore.logout();
      router.push('/login');
    }).catch(() => {});
  }
}
</script>

<style scoped>
.admin-layout { height: 100vh; }
.aside { background: #1f2937; }
.brand { color: #fff; font-size: 16px; font-weight: 700; height: 60px; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; }
.side-menu { border-right: none; }
.header { background: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow); }
.header-left { font-weight: 600; font-size: 16px; }
.header-right { display: flex; align-items: center; gap: 16px; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.main { background: var(--bg); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
