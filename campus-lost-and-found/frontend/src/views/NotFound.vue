<template>
  <div class="nf">
    <div class="code">404</div>
    <p class="msg">抱歉，你访问的页面不存在</p>
    <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
  </div>
</template>
<script setup></script>
<style scoped>
.nf { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.code { font-size: 96px; font-weight: 800; color: var(--brand); }
.msg { color: var(--text-muted); }
</style>
