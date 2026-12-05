<template>
  <div class="page-container" v-loading="loading">
    <el-page-header @back="$router.back()" :content="item?.title || '详情'" class="back" />
    <div v-if="item" class="detail">
      <div class="gallery">
        <template v-if="images.length">
          <el-image v-for="(img, i) in images" :key="i" :src="img" fit="cover" class="photo" :preview-src-list="images" :initial-index="i" preview-teleported />
        </template>
        <div v-else class="img-placeholder big">{{ item.category_icon || '📦' }}</div>
      </div>

      <div class="info">
        <div class="head">
          <h1>{{ item.title }}</h1>
          <div class="tags">
            <el-tag :type="typeInfo.type" effect="dark">{{ typeInfo.label }}</el-tag>
            <el-tag :type="statusInfo.type">{{ statusInfo.label }}</el-tag>
            <el-tag type="info" effect="plain">{{ item.category_icon }} {{ item.category_name }}</el-tag>
          </div>
        </div>
        <el-descriptions :column="2" border class="desc">
          <el-descriptions-item label="发布者">{{ item.user_nickname }}</el-descriptions-item>
          <el-descriptions-item label="联系方式">{{ item.contact }}</el-descriptions-item>
          <el-descriptions-item label="地点">{{ item.location }}</el-descriptions-item>
          <el-descriptions-item label="浏览量">{{ item.view_count }}</el-descriptions-item>
          <el-descriptions-item label="发布时间">{{ formatTime(item.created_at) }}</el-descriptions-item>
          <el-descriptions-item label="最后更新">{{ formatTime(item.updated_at) }}</el-descriptions-item>
        </el-descriptions>
        <div class="section">
          <h3>详细描述</h3>
          <p class="desc-text">{{ item.description }}</p>
          <p v-if="item.audit_reason" class="reject"><el-icon><Warning /></el-icon> 审核备注：{{ item.audit_reason }}</p>
        </div>

        <div class="actions">
          <el-button v-if="!isOwner && item.status === 'approved'" type="primary" @click="claimVisible = true">
            <el-icon><Connection /></el-icon> 我要认领
          </el-button>
          <el-button v-if="isOwner && item.status === 'approved'" type="success" @click="markStatus('claimed')">标记已认领</el-button>
          <el-button v-if="isOwner && (item.status === 'approved' || item.status === 'claimed')" @click="markStatus('closed')">关闭该信息</el-button>
        </div>

        <!-- 发布者查看认领申请 -->
        <div v-if="isOwner" class="section claims">
          <h3>认领申请（{{ claims.length }}）</h3>
          <el-empty v-if="claims.length === 0" description="暂无认领申请" :image-size="80" />
          <div v-for="c in claims" :key="c.id" class="claim-item">
            <div class="claim-head">
              <el-avatar :size="32">{{ c.user_nickname?.charAt(0) }}</el-avatar>
              <div>
                <div class="claim-user">{{ c.user_nickname }}</div>
                <div class="claim-time">{{ formatTime(c.created_at) }}</div>
              </div>
              <el-tag :type="CLAIM_STATUS_MAP[c.status].type" size="small">{{ CLAIM_STATUS_MAP[c.status].label }}</el-tag>
            </div>
            <p class="claim-msg">{{ c.message }}</p>
            <div class="claim-contact">联系方式：{{ c.contact }}</div>
            <div v-if="c.status === 'pending'" class="claim-actions">
              <el-button size="small" type="success" @click="onHandleClaim(c.id, 'approved')">通过认领</el-button>
              <el-button size="small" type="danger" @click="onHandleClaim(c.id, 'rejected')">驳回</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 认领对话框 -->
    <el-dialog v-model="claimVisible" title="提交认领申请" width="480px">
      <el-form :model="claimForm" label-width="80px">
        <el-form-item label="认领说明" required>
          <el-input v-model="claimForm.message" type="textarea" :rows="3" placeholder="请描述物品特征以证明归属（2-300字）" />
        </el-form-item>
        <el-form-item label="联系方式" required>
          <el-input v-model="claimForm.contact" placeholder="手机号/QQ/微信" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="claimVisible = false">取消</el-button>
        <el-button type="primary" :loading="claimLoading" @click="submitClaim">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getItemDetail, updateItemStatus } from '@/api/items';
import { getItemClaims, createClaim, handleClaim as handleClaimApi } from '@/api/claims';
import { useUserStore } from '@/stores/user';
import { STATUS_MAP, TYPE_MAP, parseImages, CLAIM_STATUS_MAP } from '@/utils/constants';

const route = useRoute();
const userStore = useUserStore();
const item = ref(null);
const loading = ref(false);
const claims = ref([]);
const claimVisible = ref(false);
const claimLoading = ref(false);
const claimForm = ref({ message: '', contact: '' });

const images = computed(() => parseImages(item.value?.images));
const typeInfo = computed(() => TYPE_MAP[item.value?.type] || {});
const statusInfo = computed(() => STATUS_MAP[item.value?.status] || {});
const isOwner = computed(() => userStore.isLogin && item.value && item.value.user_id === userStore.userInfo.id);

function formatTime(t) { return t ? String(t).replace('T', ' ').slice(0, 16) : '-'; }

async function fetchDetail() {
  loading.value = true;
  try {
    const { data } = await getItemDetail(route.params.id);
    item.value = data;
    if (userStore.isLogin && data.user_id === userStore.userInfo.id) {
      const res = await getItemClaims(data.id);
      claims.value = res.data;
    }
  } finally {
    loading.value = false;
  }
}

async function markStatus(status) {
  await ElMessageBox.confirm(`确认${status === 'claimed' ? '标记为已认领' : '关闭'}该信息？`, '提示', { type: 'warning' });
  await updateItemStatus(item.value.id, status);
  ElMessage.success('操作成功');
  fetchDetail();
}

async function submitClaim() {
  if (!claimForm.value.message.trim() || !claimForm.value.contact.trim()) {
    return ElMessage.warning('请填写认领说明和联系方式');
  }
  claimLoading.value = true;
  try {
    await createClaim({ itemId: item.value.id, ...claimForm.value });
    ElMessage.success('认领申请已提交，等待发布者处理');
    claimVisible.value = false;
    claimForm.value = { message: '', contact: '' };
  } finally {
    claimLoading.value = false;
  }
}

async function onHandleClaim(id, status) {
  await handleClaimApi(id, status);
  ElMessage.success('处理成功');
  fetchDetail();
}

onMounted(fetchDetail);
</script>

<style scoped>
.back { margin-bottom: 16px; }
.detail { display: grid; grid-template-columns: 1fr 1.2fr; gap: 24px; background: #fff; border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); }
.gallery { display: flex; flex-direction: column; gap: 10px; }
.photo { width: 100%; height: 200px; border-radius: 8px; }
.img-placeholder.big { height: 320px; border-radius: 8px; font-size: 72px; }
.head h1 { margin: 0 0 10px; font-size: 22px; }
.tags { display: flex; gap: 8px; margin-bottom: 16px; }
.desc { margin-bottom: 20px; }
.section { margin-top: 18px; }
.section h3 { font-size: 16px; margin: 0 0 10px; padding-left: 8px; border-left: 3px solid var(--brand); }
.desc-text { color: var(--text-muted); line-height: 1.7; white-space: pre-wrap; }
.reject { color: #e6a23c; }
.actions { display: flex; gap: 10px; margin-top: 20px; }
.claim-item { border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 10px; }
.claim-head { display: flex; align-items: center; gap: 10px; }
.claim-user { font-weight: 600; font-size: 14px; }
.claim-time { font-size: 12px; color: var(--text-muted); }
.claim-head .el-tag { margin-left: auto; }
.claim-msg { margin: 8px 0; font-size: 14px; }
.claim-contact { font-size: 13px; color: var(--text-muted); }
.claim-actions { margin-top: 10px; display: flex; gap: 8px; }
@media (max-width: 768px) { .detail { grid-template-columns: 1fr; } }
</style>
