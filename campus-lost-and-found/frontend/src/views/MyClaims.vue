<template>
  <div class="page-container">
    <h2 class="section-title">我的认领申请</h2>
    <div class="table-card" v-loading="loading">
      <el-empty v-if="!loading && list.length === 0" description="你还没有提交过认领申请" />
      <div v-for="c in list" :key="c.id" class="claim-card">
        <div class="left" @click="$router.push(`/item/${c.item_id}`)">
          <div class="item-thumb">
            <img v-if="c.item_images" :src="c.item_images.split(',')[0]" />
            <div v-else class="img-placeholder">📦</div>
          </div>
          <div class="info">
            <div class="item-title">{{ c.item_title }}</div>
            <div class="item-type"><el-tag :type="c.item_type === 'lost' ? 'danger' : 'success'" size="small">{{ c.item_type === 'lost' ? '寻物启事' : '失物招领' }}</el-tag></div>
          </div>
        </div>
        <div class="right">
          <el-tag :type="CLAIM_STATUS_MAP[c.status].type" size="small">{{ CLAIM_STATUS_MAP[c.status].label }}</el-tag>
          <div class="msg">{{ c.message }}</div>
          <div class="time">{{ formatTime(c.created_at) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getMyClaims } from '@/api/claims';
import { CLAIM_STATUS_MAP } from '@/utils/constants';

const list = ref([]);
const loading = ref(false);
function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }
async function fetchList() {
  loading.value = true;
  try { const { data } = await getMyClaims(); list.value = data; }
  finally { loading.value = false; }
}
onMounted(fetchList);
</script>

<style scoped>
.table-card { background: #fff; border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); min-height: 300px; }
.claim-card { display: flex; justify-content: space-between; padding: 14px; border-bottom: 1px solid var(--border); }
.claim-card:last-child { border-bottom: none; }
.left { display: flex; gap: 12px; cursor: pointer; flex: 1; }
.item-thumb { width: 64px; height: 64px; border-radius: 8px; overflow: hidden; flex-shrink: 0; }
.item-thumb img { width: 100%; height: 100%; object-fit: cover; }
.info { display: flex; flex-direction: column; gap: 6px; }
.item-title { font-weight: 600; }
.right { text-align: right; display: flex; flex-direction: column; gap: 6px; align-items: flex-end; }
.msg { font-size: 13px; color: var(--text-muted); max-width: 320px; }
.time { font-size: 12px; color: var(--text-muted); }
</style>
