# Bili Video Spider Web - 腾讯云 CloudBase 集成文档

## 项目概述

本项目是一个 Next.js Web 应用，成功集成了腾讯云 CloudBase 服务，实现了短信登录功能，并完成了云数据库和云存储的测试验证。

## 技术栈

- **前端框架**: Next.js 16.2.1
- **UI 框架**: Tailwind CSS 4
- **云服务**: 腾讯云 CloudBase
- **SDK**: @cloudbase/js-sdk

## CloudBase 配置

### 环境信息

- **环境 ID**: tencent-cloud-2gka9a6pb69d0000
- **地域**: ap-shanghai

### 依赖安装

```bash
npm install @cloudbase/js-sdk
npm install @cloudbase/signature-nodejs
npm install jsonwebtoken
npm install ws
```

## 功能说明

### 1. 短信登录

实现了基于腾讯云 CloudBase Auth 的短信验证码登录功能：

- 用户输入手机号
- 点击"发送验证码"按钮
- 输入收到的短信验证码
- 完成登录

**核心代码** (`lib/cloudbase.ts`):

```typescript
const app = cloudbase.init({
  env: 'tencent-cloud-2gka9a6pb69d0000',
  region: 'ap-shanghai',
  accessKey: 'your-publishable-key',
  auth: { detectSessionInUrl: true }
})
```

**登录流程** (`app/page.tsx`):

```typescript
// 发送验证码
const { data, error } = await auth.signInWithOtp({ phone })

// 验证登录
const { data, error } = await verifyFunction({ token: code })
```

### 2. 云数据库查询

成功连接并查询文档数据库：

- **集合名称**: `bili-video-spider-data`

**核心代码**:

```typescript
const db = app.database()
const result = await db.collection('bili-video-spider-data').limit(1).get()
```

### 3. 云存储临时链接

成功获取云存储中图片的临时访问链接：

- **存储桶名称**: `7465-tencent-cloud-2gka9a6pb69d0000-1411073317`
- **文件路径**: `bili-video-spider-pics/0098eef11ef622a6f0b95a642216c68ecbea3b97.jpg`

**核心代码**:

```typescript
const result = await app.getTempFileURL({
  fileList: [{
    fileID: 'cloud://7465-tencent-cloud-2gka9a6pb69d0000-1411073317/bili-video-spider-pics/0098eef11ef622a6f0b95a642216c68ecbea3b97.jpg',
    maxAge: 3600
  }]
})
```

## 关键文件说明

| 文件路径 | 说明 |
|---------|------|
| `lib/cloudbase.ts` | CloudBase SDK 初始化模块 |
| `app/page.tsx` | 主页面，包含登录和测试功能 |
| `app/globals.css` | 全局样式配置 |
| `config/mcporter.json` | CloudBase MCP 配置 |

## UI 设计

采用 **Luxury/Refined（奢华/精致）** 设计风格：

- **主色**: #1A1A2E（深蓝黑）
- **辅色**: #16213E（深蓝灰）
- **强调色**: #E94560（珊瑚红）
- **字体**: Playfair Display（标题）、DM Sans（正文）

## 运行说明

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000 即可体验短信登录和云服务测试功能。
