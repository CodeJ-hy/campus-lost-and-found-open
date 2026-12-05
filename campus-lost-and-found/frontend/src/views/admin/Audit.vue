<template>
  <div>
    <h2 class="section-title">内容审核</h2>
    <div class="card" v-loading="loading">
      <el-empty v-if="!loading && list.length === 0" description="暂无待审核内容" />
      <div v-for="item in list" :key="item.id" class="audit-item">
        <div class="cover">
          <img v-if="item.images" :src="item.images.split(',')[0]" />
          <div v-else class="img-placeholder">{{ item.category_name?.charAt(0) || '📦' }}</div>
        </div>
        <div class="body">
          <div class="title">
            <el-tag :type="item.type === 'lost' ? 'danger' : 'success'" size="small">{{ item.type === 'lost' ? '寻物' : '招领' }}</el-tag>
            <span>{{ item.title }}</span>
          </div>
          <p class="desc">{{ item.description }}</p>
          <div class="meta">
            <span>分类：{{ item.category_name }}</span>
            <span>地点：{{ item.location }}</span>
            <span>发布者：{{ item.user_nickname }}</span>
            <span>{{ formatTime(item.created_at) }}</span>
          </div>
        </div>
        <div class="ops">
          <el-button type="success" size="small" @click="audit(item, 'approved')"><el-icon><Check /></el-icon> 通过</el-button>
          <el-button type="danger" size="small" @click="reject(item)"><el-icon><Close /></el-icon> 驳回</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getPendingItems, auditItem } from '@/api/items';

const list = ref([]);
const loading = ref(false);
function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }

async function fetchList() {
  loading.value = true;
  try { const { data } = await getPendingItems(); list.value = data; }
  finally { loading.value = false; }
}
async function audit(item, status) {
  await auditItem(item.id, { status });
  ElMessage.success('操作成功');
  fetchList();
}
async function reject(item) {
  try {
    const { value } = await ElMessageBox.prompt('请输入驳回原因（可选）', '驳回内容', {
      confirmButtonText: '确认驳回', cancelButtonText: '取消', inputPlaceholder: '如：信息不完整',
    });
    await auditItem(item.id, { status: 'rejected', reason: value || '信息不符合规范' });
    ElMessage.success('已驳回');
    fetchList();
  } catch (e) { /* cancelled */ }
}
onMounted(fetchList);
</script>

<style scoped>
.card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: var(--shadow); }
.audit-item { display: flex; gap: 14px; padding: 14px; border-bottom: 1px solid var(--border); }
.audit-item:last-child { border-bottom: none; }
.cover { width: 90px; height: 90px; border-radius: 8px; overflow: hidden; flex-shrink: 0; }
.cover img { width: 100%; height: 100%; object-fit: cover; }
.body { flex: 1; }
.title { font-size: 15px; font-weight: 600; display: flex; gap: 8px; align-items: center; }
.desc { font-size: 13px; color: var(--text-muted); margin: 6px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.meta { display: flex; gap: 16px; font-size: 12px; color: var(--text-muted); flex-wrap: wrap; }
.ops { display: flex; flex-direction: column; gap: 8px; justify-content: center; }
</style>
