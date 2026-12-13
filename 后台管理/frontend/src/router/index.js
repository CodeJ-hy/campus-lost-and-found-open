import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/user';

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { title: '登录' } },
  { path: '/register', name: 'Register', component: () => import('@/views/Register.vue'), meta: { title: '注册' } },
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      { path: '', name: 'Home', component: () => import('@/views/Home.vue'), meta: { title: '首页' } },
      { path: 'item/:id', name: 'ItemDetail', component: () => import('@/views/ItemDetail.vue'), meta: { title: '详情' } },
      { path: 'publish', name: 'Publish', component: () => import('@/views/Publish.vue'), meta: { title: '发布信息', requireAuth: true } },
      { path: 'my/items', name: 'MyItems', component: () => import('@/views/MyItems.vue'), meta: { title: '我的发布', requireAuth: true } },
      { path: 'my/claims', name: 'MyClaims', component: () => import('@/views/MyClaims.vue'), meta: { title: '我的认领', requireAuth: true } },
      { path: 'profile', name: 'Profile', component: () => import('@/views/Profile.vue'), meta: { title: '个人中心', requireAuth: true } },
    ],
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requireAuth: true, requireAdmin: true },
    redirect: '/admin/dashboard',
    children: [
      { path: 'dashboard', name: 'AdminDashboard', component: () => import('@/views/admin/Dashboard.vue'), meta: { title: '数据看板' } },
      { path: 'audit', name: 'AdminAudit', component: () => import('@/views/admin/Audit.vue'), meta: { title: '内容审核' } },
      { path: 'items', name: 'AdminItems', component: () => import('@/views/admin/Items.vue'), meta: { title: '物品管理' } },
      { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/Users.vue'), meta: { title: '用户管理' } },
      { path: 'categories', name: 'AdminCategories', component: () => import('@/views/admin/Categories.vue'), meta: { title: '分类管理' } },
    ],
  },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/NotFound.vue'), meta: { title: '页面不存在' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// 全局前置守卫：登录校验 + 角色校验
router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 校园失物招领` : '校园失物招领';
  const userStore = useUserStore();
  if (to.meta.requireAuth && !userStore.token) {
    return next({ name: 'Login', query: { redirect: to.fullPath } });
  }
  if (to.meta.requireAdmin && userStore.role !== 'admin') {
    return next({ name: 'Home' });
  }
  next();
});

export default router;
