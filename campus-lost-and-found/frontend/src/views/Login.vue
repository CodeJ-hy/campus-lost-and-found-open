<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="brand">
        <span class="logo">🎒</span>
        <h1>校园失物招领</h1>
        <p class="subtitle">让每一件失物都能回家</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @keyup.enter="onSubmit">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <el-button type="primary" size="large" class="submit" :loading="loading" @click="onSubmit">登 录</el-button>
      </el-form>
      <div class="foot">
        还没有账号？<el-link type="primary" @click="$router.push('/register')">立即注册</el-link>
      </div>
      <div class="demo">
        <el-divider>演示账号</el-divider>
        <p>管理员：admin / admin123　　普通用户：alice / user123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Lock } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const formRef = ref();
const loading = ref(false);
const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function onSubmit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    await userStore.login(form);
    ElMessage.success('登录成功');
    router.push(route.query.redirect || '/');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 20px; }
.auth-card { background: #fff; border-radius: 16px; padding: 36px 40px; width: 100%; max-width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,.25); }
.brand { text-align: center; margin-bottom: 24px; }
.logo { font-size: 48px; }
.brand h1 { margin: 8px 0 4px; font-size: 24px; color: var(--brand); }
.subtitle { margin: 0; color: var(--text-muted); font-size: 13px; }
.submit { width: 100%; margin-top: 8px; }
.foot { text-align: center; margin-top: 16px; font-size: 14px; color: var(--text-muted); }
.demo { margin-top: 8px; }
.demo p { text-align: center; font-size: 12px; color: var(--text-muted); margin: 0; }
</style>
