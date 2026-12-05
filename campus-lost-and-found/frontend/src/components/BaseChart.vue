<template>
  <div ref="wrapRef" class="chart-wrap" :style="{ height, width: '100%' }">
    <v-chart ref="chartRef" :option="option" :autoresize="false" class="chart" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent, DatasetComponent } from 'echarts/components';
import VChart from 'vue-echarts';

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, DatasetComponent]);

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '320px' },
});

const wrapRef = ref(null);
const chartRef = ref(null);
let observer = null;
let timer = null;

// 容器尺寸变化时重绘，解决布局完成前初始化导致画布宽度不正确的问题
function resize() {
  const inst = chartRef.value;
  if (inst && typeof inst.resize === 'function') inst.resize();
}

onMounted(() => {
  nextTick(() => {
    resize();
    // 布局（侧边栏/栅格）稳定后再校正一次
    timer = setTimeout(resize, 400);
    if (wrapRef.value && window.ResizeObserver) {
      observer = new ResizeObserver(() => resize());
      observer.observe(wrapRef.value);
    }
  });
});

watch(() => props.option, () => nextTick(resize), { deep: true });

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
  if (observer) observer.disconnect();
  window.removeEventListener('resize', resize);
});
</script>

<style scoped>
.chart-wrap { position: relative; }
.chart { width: 100%; height: 100%; }
</style>
