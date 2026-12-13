// 全局字典：物品状态、类型
export const STATUS_OPTIONS = [
  { value: 'pending', label: '待审核', type: 'warning' },
  { value: 'approved', label: '已发布', type: 'success' },
  { value: 'rejected', label: '已驳回', type: 'danger' },
  { value: 'claimed', label: '已认领', type: 'primary' },
  { value: 'closed', label: '已关闭', type: 'info' },
];
export const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s]));

export const TYPE_OPTIONS = [
  { value: 'lost', label: '寻物启事', type: 'danger' },
  { value: 'found', label: '失物招领', type: 'success' },
];
export const TYPE_MAP = Object.fromEntries(TYPE_OPTIONS.map((t) => [t.value, t]));

export const CLAIM_STATUS_OPTIONS = [
  { value: 'pending', label: '待处理', type: 'warning' },
  { value: 'approved', label: '已通过', type: 'success' },
  { value: 'rejected', label: '已驳回', type: 'danger' },
];
export const CLAIM_STATUS_MAP = Object.fromEntries(CLAIM_STATUS_OPTIONS.map((s) => [s.value, s]));

// 解析图片字段（逗号分隔字符串 → 数组）
export function parseImages(images) {
  if (!images) return [];
  return String(images).split(',').map((s) => s.trim()).filter(Boolean);
}
