<template>
  <div class="page-container">
    <div class="toolbar">
      <h2 class="section-title">我的发布</h2>
      <el-button type="primary" @click="$router.push('/publish')"><el-icon><Plus /></el-icon> 发布新信息</el-button>
    </div>
    <div class="table-card" v-loading="loading">
      <el-table :data="list" stripe>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="类型" width="100">
          <template #default="{ row }"><el-tag :type="TYPE_MAP[row.type].type" size="small">{{ TYPE_MAP[row.type].label }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="category_name" label="分类" width="110" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><el-tag :type="STATUS_MAP[row.status].type" size="small">{{ STATUS_MAP[row.status].label }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="view_count" label="浏览" width="80" />
        <el-table-column label="发布时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link type="primary" @click="$router.push(`/item/${row.id}`)">查看</el-button>
            <el-button size="small" link type="primary" @click="$router.push(`/publish?edit=${row.id}`)">编辑</el-button>
            <el-button v-if="row.status === 'approved'" size="small" link type="success" @click="markStatus(row, 'claimed')">已认领</el-button>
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
import { getMyItems, deleteItem, updateItemStatus } from '@/api/items';
import { STATUS_MAP, TYPE_MAP } from '@/utils/constants';

const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);

function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await getMyItems({ page: page.value, pageSize: pageSize.value });
    list.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

async function markStatus(row, status) {
  await ElMessageBox.confirm('确认标记为已认领？', '提示', { type: 'warning' });
  await updateItemStatus(row.id, status);
  ElMessage.success('操作成功');
  fetchList();
}

async function remove(row) {
  await ElMessageBox.confirm('确认删除该信息？删除后不可恢复', '提示', { type: 'warning' });
  await deleteItem(row.id);
  ElMessage.success('删除成功');
  fetchList();
}

onMounted(fetchList);
</script>

<style scoped>
.toolbar { display: flex; justify-content: space-between; align-items: center; }
.table-card { background: #fff; border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>
