# 恋爱小程序 · 我们的时光

一款面向情侣的微信小程序，用于记录两人共同回忆、愿望清单与纪念日，营造温暖亲密的治愈系体验。

---

## 目录结构与文件说明

### 根目录

| 文件 | 用途 |
|------|------|
| `app.js` | 小程序入口，全局逻辑：初始化云开发、加载/保存数据（本地 + 云端）、`globalData` 管理、`refreshFromCloud` 等 |
| `app.json` | 全局配置：注册页面路径、窗口样式（导航栏、背景色）、底部 TabBar（首页/愿望/我的） |
| `app.wxss` | 全局样式：设计变量（奶油系配色、圆角、阴影）、`.card` 等通用类、主题皮肤覆盖 |
| `project.config.json` | 微信开发者工具的项目配置：编译、小程序库版本、AppID 等 |
| `project.private.config.json` | 开发者工具的私有配置（本地个性化，一般不提交） |
| `sitemap.json` | 小程序索引配置，用于微信搜索 |
| `.cursorrules` | Cursor 编辑器规则，约束 AI 的开发风格与流程 |
| `README.md` | 本文档 |

---

### `pages/` —— 页面目录

每个页面通常包含 4 个文件：`.js`（逻辑）、`.wxml`（结构）、`.wxss`（样式）、`.json`（页面配置）。

#### `pages/index/` — 首页：我们的时光机

| 文件 | 用途 |
|------|------|
| `index.js` | 首页逻辑：计算恋爱天数、从云端/本地加载时光轴列表、主题皮肤、`onShow` 时刷新云数据 |
| `index.wxml` | 首页结构：恋爱纪念日卡片、共同动态时光轴（左右交替）、悬浮「+」按钮 |
| `index.wxss` | 首页样式：纪念日卡片渐变、时光轴虚线、动态卡片拍立得风格、悬浮按钮 |
| `index.json` | 页面配置：导航栏标题、背景色 |

#### `pages/bucket/` — 工具箱：甜蜜约定

| 文件 | 用途 |
|------|------|
| `bucket.js` | 愿望清单与纪念日列表逻辑：从云/本地加载、勾选切换、`refreshFromCloud`、云函数调用 |
| `bucket.wxml` | 愿望清单列表、纪念日提醒列表、添加按钮 |
| `bucket.wxss` | 愿望项样式、纪念日卡片样式、空状态提示 |
| `bucket.json` | 页面配置 |

#### `pages/mine/` — 我的：避风港

| 文件 | 用途 |
|------|------|
| `mine.js` | 个人页逻辑：双人头像状态切换、恋爱纪念日设置、主题皮肤切换、与 `globalData`/云设置同步 |
| `mine.wxml` | 双人头像、状态文案、纪念日 picker、主题皮肤选择器 |
| `mine.wxss` | 头像圆、状态标签、主题预览块样式 |
| `mine.json` | 页面配置 |

#### `pages/post/` — 记一笔（发布动态）

| 文件 | 用途 |
|------|------|
| `post.js` | 发布逻辑：选图、输入文字、上传云存储、写入云数据库或本地、调用云函数 `timeline` |
| `post.wxml` | 图片选择区、文字输入框、发布按钮 |
| `post.wxss` | 表单卡片、图片占位、按钮样式 |
| `post.json` | 页面配置 |

#### `pages/bucket-add/` — 添加愿望

| 文件 | 用途 |
|------|------|
| `bucket-add.js` | 输入愿望标题并保存到云数据库或本地 |
| `bucket-add.wxml` | 单行输入框、添加按钮 |
| `bucket-add.wxss` | 表单样式 |
| `bucket-add.json` | 页面配置 |

#### `pages/reminder-edit/` — 添加纪念日

| 文件 | 用途 |
|------|------|
| `reminder-edit.js` | 输入纪念日名称、选择日期并保存到云/本地 |
| `reminder-edit.wxml` | 名称输入框、日期 picker、保存按钮 |
| `reminder-edit.wxss` | 表单样式 |
| `reminder-edit.json` | 页面配置 |

#### `pages/setup/` — 设置/邀请（可选，当前未在 app.json 注册）

| 文件 | 用途 |
|------|------|
| `setup.js` | 创建/加入房间逻辑，调用云函数 `room`，管理 `roomId`、`inviteCode`（需配合 `room` 云函数使用；当前项目未启用） |

---

### `cloudfunctions/` —— 云函数目录

云函数在服务端执行，不受小程序端权限限制，可跨用户读写云数据库、获取云存储临时链接。

#### `cloudfunctions/timeline/`

| 文件 | 用途 |
|------|------|
| `index.js` | 云函数 `timeline`：`action= get` 时获取时光轴列表，将云存储 fileID 转为临时链接，解决对方看不到图的问题；`action= add` 时写入动态 |

#### `cloudfunctions/getTimelineWithUrls/`

| 文件 | 用途 |
|------|------|
| `index.js` | 云函数 `getTimelineWithUrls`：获取时光轴列表并批量将图片 fileID 转为临时可访问 URL |

#### `cloudfunctions/bucket/`

| 文件 | 用途 |
|------|------|
| `index.js` | 云函数 `bucket`：`action= add` 添加愿望；`action= update` 更新愿望完成状态（所有人可编辑） |
| `config.json` | 云函数配置（如 openapi 权限） |

#### `cloudfunctions/reminders/`

| 文件 | 用途 |
|------|------|
| `config.json` | 云函数配置（当前仅有配置，无 `index.js`，纪念日可能由 `utils/cloud.js` 直接操作云库） |

---

### `utils/` —— 工具层

| 文件 | 用途 |
|------|------|
| `cloud.js` | 云开发数据层：初始化云、封装云数据库读写（时光轴、愿望、纪念日、设置）、云存储图片上传、`getTimeline`/`addTimelineItem`/`getBucket` 等，供各页面和 `app.js` 调用 |

---

### `images/` —— 图片资源

| 文件 | 用途 |
|------|------|
| `tab-home.png` / `tab-home-active.png` | 底部 Tab「首页」图标（未选中/选中） |
| `tab-bucket.png` / `tab-bucket-active.png` | 底部 Tab「愿望」图标 |
| `tab-mine.png` / `tab-mine-active.png` | 底部 Tab「我的」图标 |
| `README.txt` | 图标尺寸与命名说明（建议 81×81 像素 PNG） |

---

## 数据流概览

| 数据类型 | 本地存储 key | 云数据库集合 | 说明 |
|----------|--------------|--------------|------|
| 恋爱纪念日 | `anniversaryDate` | `settings` | 首页天数、纪念日提醒 |
| 共同动态 | `timelineList` | `timeline` | 时光轴，含图片 fileID/临时链接 |
| 愿望清单 | `bucketList` | `bucket` | 可勾选完成 |
| 纪念日提醒 | `reminderList` | `reminders` | 生日、周年等 |
| 我的状态 / TA 状态 | `myStatus` / `partnerStatus` | `settings` | 想你了、在忙等 |
| 主题皮肤 | `themeSkin` | `settings` | 奶油系、莫兰迪粉、木质暖 |

---

## 运行与云开发

1. 用微信开发者工具打开本项目。
2. 开通云开发，在云数据库中创建集合：`timeline`、`bucket`、`reminders`、`settings`。
3. 部署云函数：`timeline`、`getTimelineWithUrls`、`bucket`（右键云函数目录 → 上传并部署）。
4. 在 `images/` 中放置 TabBar 图标，或使用占位图。

---

## 功能架构

| 模块 | 页面 | 功能要点 |
|------|------|----------|
| 首页 | 我们的时光机 | 恋爱天数、时光轴动态、悬浮「+」记一笔 |
| 工具箱 | 甜蜜约定 | 愿望清单、纪念日提醒 |
| 我的 | 避风港 | 双人状态、纪念日设置、主题皮肤 |
