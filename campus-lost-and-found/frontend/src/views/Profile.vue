<template>
  <div class="page-container">
    <h2 class="section-title">个人中心</h2>
    <div class="profile-card">
      <el-tabs v-model="tab">
        <el-tab-pane label="基本资料" name="info">
          <div class="avatar-row">
            <el-avatar :size="80" :src="form.avatar">{{ form.nickname?.charAt(0) }}</el-avatar>
            <div>
              <el-upload :show-file-list="false" :before-upload="beforeAvatar" :http-request="uploadAvatar" accept="image/*">
                <el-button size="small">更换头像</el-button>
              </el-upload>
              <div class="tip">支持 jpg/png，≤ 2MB</div>
            </div>
          </div>
          <el-form :model="form" label-width="90px" style="max-width: 420px; margin-top: 16px">
            <el-form-item label="用户名"><el-input v-model="form.username" disabled /></el-form-item>
            <el-form-item label="昵称"><el-input v-model="form.nickname" maxlength="20" show-word-limit /></el-form-item>
            <el-form-item label="手机号"><el-input v-model="form.phone" placeholder="选填" /></el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="saveProfile">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="修改密码" name="pwd">
          <el-form ref="pwdRef" :model="pwdForm" :rules="pwdRules" label-width="100px" style="max-width: 420px">
            <el-form-item label="原密码" prop="oldPassword"><el-input v-model="pwdForm.oldPassword" type="password" show-password /></el-form-item>
            <el-form-item label="新密码" prop="newPassword"><el-input v-model="pwdForm.newPassword" type="password" show-password /></el-form-item>
            <el-form-item label="确认新密码" prop="confirm"><el-input v-model="pwdForm.confirm" type="password" show-password /></el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="pwdLoading" @click="savePwd">确认修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';
import { updateProfile, updatePassword } from '@/api/user';
import { uploadImages } from '@/api/upload';

const userStore = useUserStore();
const tab = ref('info');
const pwdRef = ref();
const saving = ref(false);
const pwdLoading = ref(false);
const form = reactive({ username: '', nickname: '', phone: '', avatar: '' });
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirm: '' });
const checkConfirm = (r, v, cb) => (v === pwdForm.newPassword ? cb() : cb(new Error('两次输入不一致')));
const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, max: 20, message: '长度 6-20', trigger: 'blur' }],
  confirm: [{ required: true, validator: checkConfirm, trigger: 'blur' }],
};

function beforeAvatar(file) {
  if (file.size > 2 * 1024 * 1024) { ElMessage.error('图片不能超过 2MB'); return false; }
  return /image\/(jpeg|png|gif|webp)/.test(file.type);
}
async function uploadAvatar(opt) {
  const { data } = await uploadImages([opt.file]);
  form.avatar = data.urls[0];
  ElMessage.success('头像上传成功，记得保存');
}

async function saveProfile() {
  saving.value = true;
  try {
    await updateProfile({ nickname: form.nickname, phone: form.phone, avatar: form.avatar });
    ElMessage.success('保存成功');
    userStore.fetchProfile();
  } finally { saving.value = false; }
}
async function savePwd() {
  await pwdRef.value.validate();
  pwdLoading.value = true;
  try {
    await updatePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword });
    ElMessage.success('密码修改成功');
    pwdForm.oldPassword = pwdForm.newPassword = pwdForm.confirm = '';
  } finally { pwdLoading.value = false; }
}

onMounted(() => {
  const u = userStore.userInfo || {};
  form.username = u.username; form.nickname = u.nickname; form.phone = u.phone; form.avatar = u.avatar;
});
</script>

<style scoped>
.profile-card { background: #fff; border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); max-width: 760px; margin: 0 auto; }
.avatar-row { display: flex; align-items: center; gap: 16px; }
.tip { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
</style>
