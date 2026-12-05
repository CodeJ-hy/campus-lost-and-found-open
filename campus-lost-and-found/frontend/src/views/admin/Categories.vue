<template>
  <div>
    <h2 class="section-title">分类管理</h2>
    <div class="card" v-loading="loading">
      <div class="toolbar">
        <el-button type="primary" @click="openDialog()"><el-icon><Plus /></el-icon> 新增分类</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="图标" width="80"><template #default="{ row }"><span style="font-size:20px">{{ row.icon || '📦' }}</span></template></el-table-column>
        <el-table-column prop="name" label="分类名称" min-width="160" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button size="small" link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="visible" :title="editing ? '编辑分类' : '新增分类'" width="420px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name"><el-input v-model="form.name" maxlength="20" show-word-limit /></el-form-item>
        <el-form-item label="图标"><el-input v-model="form.icon" placeholder="emoji 或图标字符，如 💻" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/api/categories';

const list = ref([]); const loading = ref(false); const visible = ref(false); const editing = ref(false); const saving = ref(false);
const formRef = ref();
const form = reactive({ id: null, name: '', icon: '', sort: 0, status: 1 });
const rules = { name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }] };

async function fetchList() { loading.value = true; try { const { data } = await getCategories(); list.value = data; } finally { loading.value = false; } }
function openDialog(row) {
  editing.value = !!row;
  if (row) Object.assign(form, { id: row.id, name: row.name, icon: row.icon, sort: row.sort, status: row.status });
  else Object.assign(form, { id: null, name: '', icon: '', sort: 0, status: 1 });
  visible.value = true;
}
async function save() {
  await formRef.value.validate();
  saving.value = true;
  try {
    if (editing.value) await updateCategory(form.id, { name: form.name, icon: form.icon, sort: form.sort, status: form.status });
    else await createCategory({ name: form.name, icon: form.icon, sort: form.sort });
    ElMessage.success('保存成功'); visible.value = false; fetchList();
  } finally { saving.value = false; }
}
async function remove(row) {
  await ElMessageBox.confirm(`确认删除分类「${row.name}」？（存在关联物品时无法删除）`, '提示', { type: 'warning' });
  await deleteCategory(row.id); ElMessage.success('删除成功'); fetchList();
}
onMounted(fetchList);
</script>

<style scoped>
.card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: var(--shadow); }
.toolbar { margin-bottom: 14px; }
</style>
