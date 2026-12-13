<template>
  <div class="page-container">
    <div class="publish-card">
      <h2 class="title">{{ isEdit ? '编辑信息' : '发布失物/招领信息' }}</h2>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" v-loading="loading">
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="lost">寻物启事（我丢了东西）</el-radio>
            <el-radio value="found">失物招领（我捡到东西）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="`${c.icon} ${c.name}`" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="简明概括，如：丢失黑色钱包" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="详细描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="描述物品特征、丢失/拾取经过等，越详细越容易认领" maxlength="1000" show-word-limit />
        </el-form-item>
        <el-form-item label="地点" prop="location">
          <el-input v-model="form.location" placeholder="丢失或拾取的具体地点" />
        </el-form-item>
        <el-form-item label="联系方式" prop="contact">
          <el-input v-model="form.contact" placeholder="手机号 / QQ / 微信，便于认领联系" />
        </el-form-item>
        <el-form-item label="图片">
          <el-upload
            :show-file-list="false"
            :before-upload="beforeUpload"
            :http-request="customUpload"
            multiple
            accept="image/*"
          >
            <el-button type="primary" plain :loading="uploading"><el-icon><Upload /></el-icon> 上传图片</el-button>
            <template #tip><div class="tip">支持 jpg/png/gif/webp，单张 ≤ 2MB，最多 6 张</div></template>
          </el-upload>
          <div class="preview">
            <div v-for="(img, i) in imageList" :key="i" class="preview-item">
              <el-image :src="img" fit="cover" class="preview-img" :preview-src-list="imageList" :initial-index="i" preview-teleported />
              <el-icon class="remove" @click="removeImage(i)"><CircleClose /></el-icon>
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="onSubmit">{{ isEdit ? '保存修改' : '提交发布' }}</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getCategories } from '@/api/categories';
import { createItem, updateItem, getItemDetail } from '@/api/items';
import { uploadImages } from '@/api/upload';

const route = useRoute();
const router = useRouter();
const formRef = ref();
const loading = ref(false);
const submitting = ref(false);
const uploading = ref(false);
const categories = ref([]);
const imageList = ref([]);
const isEdit = computed(() => !!route.query.edit);

const form = reactive({ type: 'lost', categoryId: '', title: '', description: '', location: '', contact: '' });
const rules = {
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }, { min: 2, max: 50, message: '长度 2-50', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }, { min: 5, max: 1000, message: '长度 5-1000', trigger: 'blur' }],
  location: [{ required: true, message: '请输入地点', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系方式', trigger: 'blur' }],
};

function beforeUpload(file) {
  if (file.size > 2 * 1024 * 1024) { ElMessage.error('图片不能超过 2MB'); return false; }
  if (!/image\/(jpeg|png|gif|webp)/.test(file.type)) { ElMessage.error('仅支持图片格式'); return false; }
  if (imageList.value.length >= 6) { ElMessage.error('最多上传 6 张图片'); return false; }
  return true;
}

async function customUpload(opt) {
  uploading.value = true;
  try {
    const { data } = await uploadImages([opt.file]);
    imageList.value.push(...data.urls);
    ElMessage.success('上传成功');
  } finally {
    uploading.value = false;
  }
}

function removeImage(i) { imageList.value.splice(i, 1); }

async function loadDetail(id) {
  loading.value = true;
  try {
    const { data } = await getItemDetail(id);
    form.type = data.type;
    form.categoryId = data.category_id;
    form.title = data.title;
    form.description = data.description;
    form.location = data.location;
    form.contact = data.contact;
    imageList.value = data.images ? data.images.split(',').filter(Boolean) : [];
  } finally {
    loading.value = false;
  }
}

async function onSubmit() {
  await formRef.value.validate();
  submitting.value = true;
  try {
    const payload = { ...form, images: imageList.value.join(',') };
    if (isEdit.value) {
      await updateItem(route.query.edit, payload);
      ElMessage.success('修改成功，已重新提交审核');
    } else {
      await createItem(payload);
      ElMessage.success('发布成功，等待管理员审核');
    }
    router.push('/my/items');
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  const { data } = await getCategories();
  categories.value = data.filter((c) => c.status === 1);
  if (isEdit.value) loadDetail(route.query.edit);
});
</script>

<style scoped>
.publish-card { max-width: 760px; margin: 0 auto; background: #fff; border-radius: var(--radius); padding: 28px 32px; box-shadow: var(--shadow); }
.title { margin: 0 0 20px; font-size: 20px; }
.preview { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
.preview-item { position: relative; }
.preview-img { width: 110px; height: 110px; border-radius: 8px; display: block; }
.remove { position: absolute; top: -8px; right: -8px; background: #fff; border-radius: 50%; cursor: pointer; color: #f56c6c; font-size: 20px; }
.tip { color: var(--text-muted); font-size: 12px; }
</style>
