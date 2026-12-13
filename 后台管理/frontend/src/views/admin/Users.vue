<template>
  <div>
    <h2 class="section-title">用户管理</h2>
    <div class="card" v-loading="loading">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索用户名/昵称" clearable style="width: 260px" @keyup.enter="onSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="onSearch">查询</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="用户" min-width="140">
          <template #default="{ row }">
            <div class="user-cell"><el-avatar :size="28">{{ row.nickname?.charAt(0) }}</el-avatar><span>{{ row.nickname }}（{{ row.username }}）</span></div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column label="角色" width="110">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'warning' : 'info'" size="small">{{ row.role === 'admin' ? '管理员' : '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <el-switch :model-value="row.status === 1" active-text="启用" inactive-text="禁用" @change="(v) => toggleStatus(row, v)" />
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link type="primary" @click="changeRole(row)">{{ row.role === 'admin' ? '设为普通用户' : '设为管理员' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" layout="prev, pager, next, total" @current-change="fetchList" background />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getUsers, updateUserStatus, updateUserRole } from '@/api/user';

const list = ref([]); const total = ref(0); const page = ref(1); const pageSize = ref(10);
const loading = ref(false); const keyword = ref('');
function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }
async function fetchList() {
  loading.value = true;
  try { const { data } = await getUsers({ page: page.value, pageSize: pageSize.value, keyword: keyword.value }); list.value = data.list; total.value = data.total; }
  finally { loading.value = false; }
}
function onSearch() { page.value = 1; fetchList(); }
async function toggleStatus(row, v) {
  await updateUserStatus(row.id, v ? 1 : 0);
  ElMessage.success(v ? '已启用' : '已禁用');
  fetchList();
}
async function changeRole(row) {
  const target = row.role === 'admin' ? 'user' : 'admin';
  await ElMessageBox.confirm(`确认将 ${row.nickname} 设为${target === 'admin' ? '管理员' : '普通用户'}？`, '提示', { type: 'warning' });
  await updateUserRole(row.id, target);
  ElMessage.success('角色更新成功');
  fetchList();
}
onMounted(fetchList);
</script>

<style scoped>
.card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: var(--shadow); }
.toolbar { display: flex; gap: 10px; margin-bottom: 14px; }
.user-cell { display: flex; align-items: center; gap: 8px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 14px; }
</style>
