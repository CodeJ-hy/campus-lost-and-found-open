<template>
  <div class="card" @click="$router.push(`/item/${item.id}`)">
    <div class="cover">
      <template v-if="images.length">
        <el-image :src="images[0]" fit="cover" class="cover-img" :preview-src-list="images" preview-teleported />
      </template>
      <div v-else class="img-placeholder">{{ item.category_icon || '📦' }}</div>
      <el-tag :type="typeInfo.type" size="small" class="type-tag" effect="dark">{{ typeInfo.label }}</el-tag>
      <el-tag :type="statusInfo.type" size="small" class="status-tag">{{ statusInfo.label }}</el-tag>
    </div>
    <div class="body">
      <h3 class="title">{{ item.title }}</h3>
      <p class="desc">{{ item.description }}</p>
      <div class="meta">
        <span class="cat">{{ item.category_icon }} {{ item.category_name }}</span>
        <span class="loc"><el-icon><Location /></el-icon>{{ item.location }}</span>
      </div>
      <div class="foot">
        <span class="user">{{ item.user_nickname }}</span>
        <span class="views"><el-icon><View /></el-icon>{{ item.view_count }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { STATUS_MAP, TYPE_MAP, parseImages } from '@/utils/constants';

const props = defineProps({ item: { type: Object, required: true } });
const images = computed(() => parseImages(props.item.images));
const typeInfo = computed(() => TYPE_MAP[props.item.type] || { label: props.item.type, type: 'info' });
const statusInfo = computed(() => STATUS_MAP[props.item.status] || { label: props.item.status, type: 'info' });
</script>

<style scoped>
.card { background: var(--card); border-radius: var(--radius); overflow: hidden; cursor: pointer; box-shadow: var(--shadow); transition: transform .2s, box-shadow .2s; display: flex; flex-direction: column; }
.card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(79,70,229,.16); }
.cover { position: relative; height: 160px; overflow: hidden; }
.cover-img { width: 100%; height: 100%; }
.type-tag { position: absolute; top: 10px; left: 10px; }
.status-tag { position: absolute; top: 10px; right: 10px; }
.body { padding: 12px 14px; flex: 1; display: flex; flex-direction: column; }
.title { font-size: 15px; font-weight: 600; margin: 0 0 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.desc { font-size: 13px; color: var(--text-muted); margin: 0 0 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }
.meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }
.meta span { display: flex; align-items: center; gap: 3px; }
.foot { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-top: auto; padding-top: 8px; border-top: 1px dashed var(--border); }
.foot span { display: flex; align-items: center; gap: 3px; }
</style>
