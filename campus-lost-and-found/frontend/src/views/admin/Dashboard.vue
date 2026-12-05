<template>
  <div v-loading="loading">
    <h2 class="section-title">数据统计看板</h2>
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="8" :md="4" v-for="s in stats" :key="s.label">
        <div class="stat-card" :style="{ borderTopColor: s.color }">
          <div class="stat-icon" :style="{ background: s.color }">{{ s.icon }}</div>
          <div>
            <div class="stat-num">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :md="14">
        <div class="chart-card">
          <h3>各分类物品数量</h3>
          <BaseChart :option="categoryOption" height="320px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="10">
        <div class="chart-card">
          <h3>物品状态分布</h3>
          <BaseChart :option="statusOption" height="320px" />
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :md="14">
        <div class="chart-card">
          <h3>近 7 天发布趋势</h3>
          <BaseChart :option="trendOption" height="300px" />
        </div>
      </el-col>
      <el-col :xs="24" :md="10">
        <div class="chart-card">
          <h3>寻物 / 招领 占比</h3>
          <BaseChart :option="typeOption" height="300px" />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getDashboard } from '@/api/dashboard';
import BaseChart from '@/components/BaseChart.vue';

const loading = ref(false);
const data = ref({ overview: {}, byCategory: [], byStatus: [], trend: [], byType: [] });

const stats = computed(() => {
  const o = data.value.overview;
  return [
    { label: '注册用户', value: o.userCount ?? 0, icon: '👥', color: '#4f46e5' },
    { label: '信息总数', value: o.itemCount ?? 0, icon: '📋', color: '#0ea5e9' },
    { label: '待审核', value: o.pendingCount ?? 0, icon: '⏳', color: '#f59e0b' },
    { label: '已认领', value: o.claimedCount ?? 0, icon: '✅', color: '#10b981' },
    { label: '总浏览量', value: o.viewCount ?? 0, icon: '👁️', color: '#ec4899' },
  ];
});

const baseGrid = { left: 40, right: 20, top: 30, bottom: 30 };
const categoryOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: baseGrid,
  xAxis: { type: 'category', data: data.value.byCategory.map((d) => d.name), axisLabel: { interval: 0, rotate: data.value.byCategory.length > 6 ? 30 : 0 } },
  yAxis: { type: 'value', minInterval: 1 },
  series: [{ type: 'bar', data: data.value.byCategory.map((d) => d.value), itemStyle: { color: '#6366f1', borderRadius: [6, 6, 0, 0] }, barWidth: '45%' }],
}));
const statusOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['45%', '70%'], center: ['50%', '45%'], data: data.value.byStatus, label: { formatter: '{b}: {c}' } }],
}));
const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: baseGrid,
  xAxis: { type: 'category', data: data.value.trend.map((d) => d.date) },
  yAxis: { type: 'value', minInterval: 1 },
  series: [{ type: 'line', data: data.value.trend.map((d) => d.value), smooth: true, areaStyle: { color: 'rgba(99,102,241,.25)' }, itemStyle: { color: '#4f46e5' } }],
}));
const typeOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{ type: 'pie', radius: '65%', center: ['50%', '45%'], data: data.value.byType, label: { formatter: '{b}\n{d}%' } }],
}));

async function fetchData() {
  loading.value = true;
  try { const { data: d } = await getDashboard(); data.value = d; }
  finally { loading.value = false; }
}
onMounted(fetchData);
</script>

<style scoped>
.stat-row, .chart-row { margin-bottom: 16px; }
.stat-card { background: #fff; border-radius: 10px; padding: 16px; display: flex; align-items: center; gap: 12px; border-top: 3px solid; box-shadow: var(--shadow); }
.stat-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; color: #fff; }
.stat-num { font-size: 24px; font-weight: 700; }
.stat-label { font-size: 13px; color: var(--text-muted); }
.chart-card { background: #fff; border-radius: 10px; padding: 16px; box-shadow: var(--shadow); }
.chart-card h3 { margin: 0 0 8px; font-size: 15px; }
</style>
