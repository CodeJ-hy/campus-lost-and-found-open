<template>
  <div>
    <!-- Hero -->
    <section class="hero">
      <div class="hero-inner">
        <h1>校园失物招领平台</h1>
        <p>丢失物品？捡到东西？在这里发布与认领，让温暖在校园传递</p>
        <el-input v-model="keyword" placeholder="搜索标题、描述或地点…" class="search" size="large" clearable @keyup.enter="onSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
          <template #append><el-button @click="onSearch">搜索</el-button></template>
        </el-input>
      </div>
    </section>

    <div class="page-container">
      <!-- 筛选区 -->
      <div class="filter-bar">
        <el-radio-group v-model="typeFilter" @change="onFilterChange" class="type-tabs">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="lost">寻物启事</el-radio-button>
          <el-radio-button label="found">失物招领</el-radio-button>
        </el-radio-group>
        <div class="cats">
          <el-tag :type="catFilter === '' ? 'primary' : 'info'" effect="plain" class="cat-tag" @click="selectCat('')">全部分类</el-tag>
          <el-tag v-for="c in categories" :key="c.id" :type="catFilter === c.id ? 'primary' : 'info'" effect="plain" class="cat-tag" @click="selectCat(c.id)">
            {{ c.icon }} {{ c.name }}
          </el-tag>
        </div>
      </div>

      <!-- 列表 -->
      <div v-loading="loading" class="grid">
        <ItemCard v-for="item in list" :key="item.id" :item="item" />
        <el-empty v-if="!loading && list.length === 0" description="暂无相关信息" />
      </div>

      <div class="pagination">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" layout="prev, pager, next, total" @current-change="fetchList" background />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getItems } from '@/api/items';
import { getCategories } from '@/api/categories';
import ItemCard from '@/components/ItemCard.vue';

const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(9);
const loading = ref(false);
const keyword = ref('');
const typeFilter = ref('');
const catFilter = ref('');
const categories = ref([]);

async function fetchList() {
  loading.value = true;
  try {
    const params = { page: page.value, pageSize: pageSize.value };
    if (keyword.value) params.keyword = keyword.value;
    if (typeFilter.value) params.type = typeFilter.value;
    if (catFilter.value) params.categoryId = catFilter.value;
    const { data } = await getItems(params);
    list.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

async function fetchCats() {
  const { data } = await getCategories();
  categories.value = data.filter((c) => c.status === 1);
}

function onSearch() { page.value = 1; fetchList(); }
function onFilterChange() { page.value = 1; fetchList(); }
function selectCat(id) { catFilter.value = id; page.value = 1; fetchList(); }

onMounted(() => { fetchCats(); fetchList(); });
</script>

<style scoped>
.hero { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff; padding: 56px 20px 48px; text-align: center; }
.hero-inner { max-width: 760px; margin: 0 auto; }
.hero h1 { font-size: 32px; margin: 0 0 10px; }
.hero p { margin: 0 0 22px; opacity: .9; font-size: 15px; }
.search { max-width: 560px; margin: 0 auto; }
.filter-bar { background: #fff; border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); margin-bottom: 20px; display: flex; flex-direction: column; gap: 12px; }
.type-tabs { align-self: flex-start; }
.cats { display: flex; flex-wrap: wrap; gap: 8px; }
.cat-tag { cursor: pointer; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px; }
.pagination { display: flex; justify-content: center; margin-top: 28px; }
</style>
