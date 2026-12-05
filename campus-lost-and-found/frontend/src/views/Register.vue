<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="brand">
        <span class="logo">🎒</span>
        <h1>注册账号</h1>
        <p class="subtitle">加入校园失物招领，帮助更多人</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="3-20 位字符" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="选填，最长 20 字符" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="选填，便于联系" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="6-20 位" :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirm">
          <el-input v-model="form.confirm" type="password" placeholder="再次输入密码" :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="primary" class="submit" :loading="loading" @click="onSubmit">注 册</el-button>
      </el-form>
      <div class="foot">
        已有账号？<el-link type="primary" @click="$router.push('/login')">去登录</el-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Lock } from '@element-plus/icons-vue';
import { register } from '@/api/auth';

const router = useRouter();
const formRef = ref();
const loading = ref(false);
const form = reactive({ username: '', nickname: '', phone: '', password: '', confirm: '' });
const validateConfirm = (rule, value, cb) => value === form.password ? cb() : cb(new Error('两次输入的密码不一致'));
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }, { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }],
  confirm: [{ required: true, validator: validateConfirm, trigger: 'blur' }],
  phone: [{ pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }],
};

async function onSubmit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    await register({ username: form.username, nickname: form.nickname, phone: form.phone, password: form.password });
    ElMessage.success('注册成功，请登录');
    router.push('/login');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 20px; }
.auth-card { background: #fff; border-radius: 16px; padding: 32px 40px; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,.25); }
.brand { text-align: center; margin-bottom: 20px; }
.logo { font-size: 44px; }
.brand h1 { margin: 6px 0 4px; font-size: 22px; color: var(--brand); }
.subtitle { margin: 0; color: var(--text-muted); font-size: 13px; }
.submit { width: 100%; margin-top: 8px; }
.foot { text-align: center; margin-top: 16px; font-size: 14px; color: var(--text-muted); }
</style>
