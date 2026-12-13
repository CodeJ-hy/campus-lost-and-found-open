<template>
  <div>
    <h2 class="section-title">物品管理</h2>
    <div class="card" v-loading="loading">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索标题/描述" clearable style="width: 260px" @keyup.enter="onSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="onSearch">查询</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column label="类型" width="90">
          <template #default="{ row }"><el-tag :type="TYPE_MAP[row.type].type" size="small">{{ TYPE_MAP[row.type].label }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="category_name" label="分类" width="100" />
        <el-table-column prop="user_nickname" label="发布者" width="100" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag :type="STATUS_MAP[row.status].type" size="small">{{ STATUS_MAP[row.status].label }}</el-tag></template>
        </el-table-column>
        <el-table-column label="发布时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link type="primary" @click="$router.push(`/item/${row.id}`)">查看</el-button>
            <el-button v-if="row.status === 'pending'" size="small" link type="success" @click="quickAudit(row, 'approved')">通过</el-button>
            <el-button size="small" link type="danger" @click="remove(row)">删除</el-button>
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
import { getAdminItems, deleteItem, auditItem } from '@/api/items';
import { STATUS_MAP, TYPE_MAP } from '@/utils/constants';

const list = ref([]); const total = ref(0); const page = ref(1); const pageSize = ref(10);
const loading = ref(false); const keyword = ref('');
function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }
async function fetchList() {
  loading.value = true;
  try {
    const { data } = await getAdminItems({ page: page.value, pageSize: pageSize.value, keyword: keyword.value });
    list.value = data.list; total.value = data.total;
  } finally { loading.value = false; }
}
function onSearch() { page.value = 1; fetchList(); }
async function quickAudit(row, status) { await auditItem(row.id, { status }); ElMessage.success('已通过审核'); fetchList(); }
async function remove(row) {
  await ElMessageBox.confirm('确认删除该信息？', '提示', { type: 'warning' });
  await deleteItem(row.id); ElMessage.success('删除成功'); fetchList();
}
onMounted(fetchList);
</script>

<style scoped>
.card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: var(--shadow); }
.toolbar { display: flex; gap: 10px; margin-bottom: 14px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 14px; }
</style>
