# 腾讯云 CloudBase 管理后台 - 代码说明文档

## 一、项目概述

本文档说明了 B 站视频爬虫网站管理后台的技术实现，该后台集成了腾讯云 CloudBase MCP，实现了独立的登录注册系统以及数据源管理功能。

## 二、技术架构

### 2.1 核心技术栈

- **前端框架**: Next.js 16.2.1 (Turbopack)
- **云服务**: 腾讯云 CloudBase (云开发)
- **状态管理**: React Context API
- **样式方案**: Tailwind CSS

### 2.2 CloudBase 配置

项目使用腾讯云 CloudBase JS SDK 进行云端服务集成：

**配置文件**: `lib/cloudbase.ts`

```typescript
const PUBLISHABLE_KEY = 'eyJhbGciOiJSUzI1NiIsImlrZCI6IjlkMWRjMzFlLWI0ZDAtNDQ4Yi1hNzZmLTI...'

app = cloudbase.init({
  env: 'tencent-cloud-2gka9a6pb69d0000',
  region: 'ap-shanghai',
  accessKey: PUBLISHABLE_KEY,
  auth: { detectSessionInUrl: true }
})
```

**导出函数**:
- `getAuth()` - 获取认证实例
- `getDb()` - 获取数据库实例
- `getApp()` - 获取应用实例

## 三、功能模块

### 3.1 独立登录/注册系统

由于管理后台需要与首页的短信登录区分，我们实现了一套基于用户名密码的独立认证系统。

**认证上下文**: `contexts/AdminAuthContext.tsx`

```typescript
interface AdminUser {
  username: string
  email?: string
}

interface AdminAuthContextType {
  adminUser: AdminUser | null
  login: (username: string, password: string) => Promise<boolean>
  register: (username: string, password: string, email?: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}
```

**存储方案**: 使用浏览器 localStorage 存储用户信息
- `adminUsers` - 存储所有注册用户信息
- `adminUser` - 存储当前登录用户信息

### 3.2 登录页面

**文件**: `app/admin/login/page.tsx`

功能特点:
- 支持登录/注册模式切换
- 用户名 + 密码认证
- 可选邮箱注册
- 登录成功后自动跳转到管理后台

### 3.3 管理后台布局

**文件**: `app/admin/layout.tsx`

布局结构:
- 左侧侧边栏 (可折叠/展开)
  - 包含"数据源"菜单项
  - 显示当前用户信息
  - 退出登录按钮
- 右侧主体内容区

### 3.4 数据源页面

**文件**: `app/admin/page.tsx`

核心功能:

1. **数据库查询**
   - 集合名称: `bili-video-spider-data`
   - 自动获取最多 50 条数据

2. **云存储图片渲染**
   - 存储桶: `7465-tencent-cloud-2gka9a6pb69d0000-1411073317`
   - 通过 `getTempFileURL` API 获取临时访问链接
   - 图片路径示例: `bili-video-spider-pics/0098eef11ef622a6f0b95a642216c68ecbea3b97.jpg`

3. **数据展示**
   - 卡片式布局展示
   - 自动渲染 cover 字段对应的封面图片
   - 显示标题、作者、播放量等信息
   - 支持展开查看完整 JSON 数据

4. **刷新功能**
   - 提供刷新按钮重新加载数据

## 四、页面路由

| 路由 | 说明 |
|------|------|
| `/admin/login` | 登录/注册页面 |
| `/admin` | 数据源管理页面 |

## 五、开发注意事项

### 5.1 Context  Provider 嵌套

- 登录页面 (`/admin/login`) 有独立的 `AdminAuthProvider`
- 管理后台主页面 (`/admin`) 也有自己的 `AdminAuthProvider`
- 两个 Provider 各自独立，避免状态冲突

### 5.2 路由跳转注意事项

在 React 组件渲染过程中不应直接调用 `router.push()`，应使用 `useEffect` 钩子:

```typescript
useEffect(() => {
  if (!isLoading && !adminUser) {
    router.push('/admin/login')
  }
}, [adminUser, isLoading, router])
```

### 5.3 安全说明

当前实现使用 localStorage 存储用户密码，仅用于演示目的。生产环境建议:
- 使用服务端认证
- 密码加密存储
- 使用 HTTPS 传输

## 六、测试验证

已验证功能:
- ✅ 管理后台登录/注册
- ✅ 数据库数据查询
- ✅ 云存储图片临时链接获取
- ✅ 数据卡片展示
- ✅ 封面图片渲染

---

**文档生成日期**: 2026-03-23
