<template>
  <div class="auth-wrap">
    <el-card class="auth-card" shadow="hover">
      <template #header>
        <div class="auth-header">
          <el-icon :size="28" color="#67c23a"><EditPen /></el-icon>
          <h2>校园失物招领 · 注册</h2>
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
          <el-input v-model="form.username" placeholder="3-20 字符" :prefix-icon="User" />
        </el-form-item>

        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="选填，默认同用户名" :prefix-icon="Postcard" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="6-20 字符" :prefix-icon="Lock" show-password />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirm">
          <el-input v-model="form.confirm" type="password" placeholder="再次输入密码" :prefix-icon="Lock" show-password />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="选填，11 位手机号" :prefix-icon="Iphone" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" class="w-100" @click="onSubmit">
            注册
          </el-button>
        </el-form-item>

        <el-form-item class="text-center" label-width="0">
          <span class="text-muted">已有账号？</span>
          <router-link to="/login">返回登录</router-link>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import authApi from '@/api/auth';

const router   = useRouter();
const formRef  = ref(null);
const loading  = ref(false);

const form = reactive({
  username: '', nickname: '', password: '', confirm: '', phone: ''
});

/** 前端表单校验规则（双层校验 · 前端层） */
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度 3-20 字符', trigger: 'blur' }
  ],
  nickname: [{ min: 1, max: 32, message: '昵称最多 32 字符', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度 6-20 字符', trigger: 'blur' }
  ],
  confirm: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_, value, cb) => {
        value === form.password ? cb() : cb(new Error('两次密码不一致'));
      },
      trigger: 'blur'
    }
  ],
  phone: [
    {
      validator: (_, value, cb) => {
        if (!value) return cb();
        /^1[3-9]\d{9}$/.test(value) ? cb() : cb(new Error('手机号格式不正确'));
      },
      trigger: 'blur'
    }
  ]
};

async function onSubmit() {
  await formRef.value?.validate();
  loading.value = true;
  try {
    await authApi.register({
      username: form.username,
      nickname: form.nickname || form.username,
      password: form.password,
      phone: form.phone || ''
    });
    ElMessage.success('注册成功，请登录');
    router.replace('/login');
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
.auth-card { width: 460px; border-radius: 12px; }
.auth-header { display: flex; align-items: center; justify-content: center; gap: 10px; }
.auth-header h2 { margin: 0; font-size: 1.2rem; color: #303133; }
.text-muted { color: #909399; margin-right: 8px; }
.text-center { text-align: center; }
.w-100 { width: 100%; }
</style>
