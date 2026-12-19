<template>
  <div class="home-wrap">
    <el-container>
      <el-header class="home-header">
        <div class="brand">
          <el-icon :size="26" color="#409eff"><House /></el-icon>
          <span class="brand-title">校园失物招领系统</span>
        </div>
        <div class="home-nav">
          <template v-if="userStore.isLogin">
            <el-tag type="success" effect="light" round>
              {{ userStore.userInfo?.nickname || userStore.userInfo?.username }}
            </el-tag>
            <el-button link type="primary" @click="onLogout">
              <el-icon class="me-1"><SwitchButton /></el-icon>退出
            </el-button>
          </template>
          <template v-else>
            <el-button type="primary" @click="$router.push('/login')">登录</el-button>
            <el-button @click="$router.push('/register')">注册</el-button>
          </template>
        </div>
      </el-header>

      <el-main class="home-main"></el-main>
    </el-container>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

const userStore = useUserStore();
const router    = useRouter();

async function onLogout() {
  await ElMessageBox.confirm('确认退出登录？', '提示', { type: 'warning' });
  userStore.logout();
  ElMessage.success('已退出');
  router.push('/');
}
</script>

<style scoped>
.home-wrap { min-height: 100vh; background: #f5f7fa; }
.home-header {
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  height: 60px;
}
.brand { display: flex; align-items: center; gap: 10px; }
.brand-title { font-size: 1.15rem; font-weight: 600; color: #303133; }
.home-nav { display: flex; align-items: center; gap: 12px; }
.home-main { padding: 24px 32px; max-width: 1100px; margin: 0 auto; }
.info-card { margin-top: 20px; }
.me-1 { margin-right: 4px; }
</style>
