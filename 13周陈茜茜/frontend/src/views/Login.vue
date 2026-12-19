<template>
  <div class="auth-wrap">
    <el-card class="auth-card" shadow="hover">
      <template #header>
        <div class="auth-header">
          <el-icon :size="28" color="#409eff"><UserFilled /></el-icon>
          <h2>校园失物招领 · 登录</h2>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        size="large"
        @submit.prevent
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="onSubmit"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" class="w-100" @click="onSubmit">
            登录
          </el-button>
        </el-form-item>

        <el-form-item class="text-center" label-width="0">
          <span class="text-muted">还没有账号？</span>
          <router-link to="/register">立即注册</router-link>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import authApi from '@/api/auth';
import { useUserStore } from '@/stores/user';

const route  = useRoute();
const router = useRouter();
const userStore = useUserStore();

const formRef = ref(null);
const loading = ref(false);

const form = reactive({ username: '', password: '' });

/** 前端表单校验规则（双层校验 · 前端层） */
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度 3-20', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度 6-20', trigger: 'blur' }
  ]
};

async function onSubmit() {
  await formRef.value?.validate();     // 触发 Element Plus 前端校验
  loading.value = true;
  try {
    const res = await authApi.login(form);    // 后端 express-validator 再次校验
    userStore.setAuth(res.data.token, res.data.userInfo);
    ElMessage.success('登录成功');
    // 回跳原页面（存在 redirect 则优先）
    const redirect = route.query.redirect || '/';
    router.replace(redirect);
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}
.auth-card { width: 440px; border-radius: 12px; }
.auth-header {
  display: flex; align-items: center; justify-content: center; gap: 10px;
}
.auth-header h2 { margin: 0; font-size: 1.2rem; color: #303133; }
.text-muted { color: #909399; margin-right: 8px; }
.text-center { text-align: center; }
.w-100 { width: 100%; }
</style>
