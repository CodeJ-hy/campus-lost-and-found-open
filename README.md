# 校园失物招领系统（Campus Lost & Found）

一个面向高校校园真实生活场景的**失物招领 Web 应用**：学生可以发布寻物启事 / 失物招领信息，上传图片，其他同学可提交认领申请，发布者审核通过后完成认领闭环；管理员负责内容审核、用户与分类管理、数据统计。

> 《Web 前端开发技术》课程考核作品 · 技术栈：Vue3 + Vue Router + Pinia + Element Plus + Axios（前端） / Node.js Express + JWT（后端） / MySQL 8（数据库），前后端分离。

---

## 界面效果预览

| 首页列表 | 物品详情 |
| --- | --- |
| ![首页](screenshots/03-首页列表.png) | ![详情](screenshots/04-物品详情.png) |

| 数据看板 | 内容审核 |
| --- | --- |
| ![看板](screenshots/09-后台数据看板.png) | ![审核](screenshots/10-后台内容审核.png) |

> 更多截图（登录/注册、发布、我的发布/认领、个人中心、物品/用户/分类管理）见 [`screenshots/`](screenshots/)。

---

## 一、功能模块（对应考核必做项）

| 序号 | 必做模块 | 实现情况 |
| --- | --- | --- |
| 1 | 用户注册登录与角色权限 | ✅ 注册登录、bcrypt 密码加密、JWT 鉴权、普通用户/管理员 2 种角色、前后端双层校验（前端 Element Plus 表单校验 + 后端 express-validator） |
| 2 | 核心业务数据管理 | ✅ 物品信息增删改查、分类管理、分页、关键字搜索、状态流转（待审核→已发布→已认领→已关闭 / 驳回） |
| 3 | 文件上传 | ✅ 物品图片上传（multer，单张 ≤2MB，最多 6 张），上传成功可回显预览 |
| 4 | 数据统计看板 | ✅ 基于真实数据的 4 个统计图表：分类柱状图、状态饼图、近 7 天趋势折线图、寻物/招领占比饼图 |
| 5 | 后台管理 | ✅ 内容审核（通过/驳回）、物品管理、用户启用禁用与角色切换、分类增删改查 |
| 6 | 工程质量 | ✅ 统一异常处理与参数校验、README 一键启动、Git 提交记录可查 |

附加亮点：**认领申请与审核闭环**（独立 `claims` 表，外键关联物品与用户，通过认领后物品自动置为已认领）。

---

## 二、技术栈

**前端**
- Vue 3（`<script setup>` 组合式 API）+ Vite 5
- Vue Router 4（含全局前置守卫：登录校验 + 角色校验）
- Pinia（用户状态管理，token 持久化到 localStorage）
- Element Plus + @element-plus/icons-vue（中文语言包）
- Axios（请求/响应拦截器，统一错误提示与 401 处理）
- ECharts + vue-echarts（统计图表）

**后端**
- Node.js + Express 4
- mysql2（连接池）
- jsonwebtoken（JWT 签发与校验）
- bcryptjs（密码哈希）
- multer（图片上传）
- express-validator（参数校验）
- cors、dotenv

**数据库**：MySQL 8.4，4 张业务表（`users` / `categories` / `items` / `claims`），含外键关联。

---

## 三、目录结构

```
campus-lost-and-found/
├── backend/                # 后端 Express 工程
│   ├── src/
│   │   ├── app.js          # 入口，挂载路由与中间件
│   │   ├── config/db.js    # MySQL 连接池
│   │   ├── middleware/     # auth(JWT鉴权+角色) / error(统一异常) / validate(参数校验)
│   │   ├── routes/         # auth / users / categories / items / claims / dashboard / upload
│   │   ├── utils/          # jwt / password / response(统一响应)
│   │   └── scripts/initDb.js
│   ├── sql/
│   │   ├── schema.sql      # 建库建表（含外键）
│   │   └── seed.sql        # 示例种子数据
│   ├── .env.example
│   └── package.json
├── frontend/               # 前端 Vue3 工程
│   ├── src/
│   │   ├── api/            # axios 实例与各业务接口
│   │   ├── layouts/        # DefaultLayout(前台) / AdminLayout(后台)
│   │   ├── views/          # 登录/注册/首页/详情/发布/我的发布/我的认领/个人中心 + admin/*
│   │   ├── components/     # ItemCard / BaseChart
│   │   ├── router/         # 路由表 + 全局守卫
│   │   ├── stores/         # Pinia user store
│   │   ├── utils/constants.js
│   │   └── styles/global.css
│   ├── vite.config.js      # 含 /api、/uploads 代理
│   └── package.json
├── docs/                   # 项目报告、交付清单、页面原型、访谈留痕、周报
├── screenshots/            # 系统运行截图
└── README.md
```

---

## 四、一键启动（本地运行）

### 环境要求
- Node.js ≥ 18
- MySQL 8.x（本机 3306 端口）

### 步骤 1：初始化数据库
```bash
cd backend
# 1) 复制环境变量并填入你的 MySQL 密码
cp .env.example .env        # Windows: copy .env.example .env，然后编辑 .env 中 DB_PASSWORD

# 2) 安装依赖
npm install

# 3) 一键建库 + 建表 + 导入种子数据
npm run init-db
```
> 种子数据内置演示账号：管理员 `admin / admin123`，普通用户 `alice / user123`（bob、carol 密码同为 user123）。

### 步骤 2：启动后端（端口 3000）
```bash
cd backend
npm start        # 或 npm run dev（热重载）
```
看到 `backend running at http://localhost:3000` 即成功，健康检查：`GET http://localhost:3000/api/health`。

### 步骤 3：启动前端（端口 5173）
```bash
cd frontend
npm install
npm run dev
```
浏览器打开 http://localhost:5173 即可访问。前端通过 Vite 代理把 `/api`、`/uploads` 转发到后端 3000 端口，无需额外配置跨域。

### 构建生产包
```bash
cd frontend && npm run build   # 产物在 frontend/dist
```

---

## 五、接口概览（统一前缀 `/api`，统一响应 `{ code, message, data }`）

| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 注册 | 否 |
| POST | `/api/auth/login` | 登录（返回 token） | 否 |
| GET | `/api/auth/profile` | 当前用户信息 | 是 |
| GET | `/api/items` | 物品列表（分页+搜索+筛选） | 否 |
| GET | `/api/items/:id` | 物品详情（浏览量+1） | 否 |
| POST | `/api/items` | 发布物品（默认待审核） | 是 |
| PUT/DELETE | `/api/items/:id` | 修改/删除（本人或管理员） | 是 |
| GET | `/api/items/mine/list` | 我的发布 | 是 |
| PUT | `/api/items/:id/status` | 标记已认领/已关闭 | 是 |
| GET | `/api/items/admin/pending` | 待审核列表 | 管理员 |
| PUT | `/api/items/:id/audit` | 审核通过/驳回 | 管理员 |
| POST | `/api/claims` | 提交认领申请 | 是 |
| GET | `/api/claims/mine` | 我的认领 | 是 |
| GET | `/api/claims/item/:id` | 某物品的认领申请 | 发布者/管理员 |
| PUT | `/api/claims/:id` | 通过/驳回认领 | 发布者/管理员 |
| GET | `/api/categories` | 分类列表 | 否 |
| POST/PUT/DELETE | `/api/categories[/:id]` | 分类增删改 | 管理员 |
| GET | `/api/users` | 用户列表（分页+搜索） | 管理员 |
| PUT | `/api/users/:id/status` | 启用/禁用用户 | 管理员 |
| PUT | `/api/users/:id/role` | 设置角色 | 管理员 |
| GET | `/api/dashboard` | 统计看板数据 | 管理员 |
| POST | `/api/upload/image` | 图片上传（multipart，字段名 files） | 是 |

> 需鉴权接口在请求头携带 `Authorization: Bearer <token>`。

---

## 六、状态流转说明

物品状态：`pending`(待审核) → 管理员审核 → `approved`(已发布) 或 `rejected`(已驳回)；已发布物品可被认领，发布者通过认领申请后自动变为 `claimed`(已认领)，也可手动 `closed`(已关闭)。用户修改已发布物品会重新进入待审核。

---

## 七、AI 辅助使用声明

本项目在开发过程中使用了 AI 辅助工具进行代码生成与联调排错，所有关键逻辑（JWT 鉴权流程、状态流转、外键关联查询、统计聚合）均已人工复核并可现场解释。详见 `docs/项目成果交付清单文档.md`。
