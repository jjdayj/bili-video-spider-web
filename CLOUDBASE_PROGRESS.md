# 腾讯云 CloudBase MCP 集成全过程记录

## 任务目标

1. 安装腾讯云 CloudBase 官方 skill
2. 配置 CloudBase MCP
3. 实现短信登录功能
4. 测试文档数据库查询
5. 测试云存储临时链接获取

---

## 详细步骤

### 第一步：安装 CloudBase Skills

执行命令安装腾讯云 CloudBase 官方 skill：

```bash
npx skills add tencentcloudbase/cloudbase-skills -y
```

**结果**: ✅ 成功安装，安装位置为 `.\.agents\skills\cloudbase`，包含 42 个 agents。

---

### 第二步：配置 CloudBase MCP

#### 2.1 创建 MCP 配置文件

创建 `config/mcporter.json` 文件：

```json
{
  "mcpServers": {
    "cloudbase": {
      "command": "npx",
      "args": ["@cloudbase/cloudbase-mcp@latest"],
      "description": "CloudBase MCP",
      "lifecycle": "keep-alive"
    }
  }
}
```

#### 2.2 设备码认证

执行以下命令进行身份认证：

```bash
# 1. 检查认证状态
npx mcporter call cloudbase.auth action=status

# 2. 发起设备码登录
npx mcporter call cloudbase.auth action=start_auth authMode=device

# 3. 用户在浏览器中完成授权后，检查状态
npx mcporter call cloudbase.auth action=status

# 4. 绑定环境
npx mcporter call cloudbase.auth action=set_env envId=tencent-cloud-2gka9a6pb69d0000
```

**结果**: ✅ 成功完成身份认证，绑定环境 `tencent-cloud-2gka9a6pb69d0000`

---

### 第三步：安装项目依赖

在 Next.js 项目中安装 CloudBase SDK：

```bash
npm install @cloudbase/js-sdk
npm install @cloudbase/signature-nodejs
npm install jsonwebtoken
npm install ws
```

---

### 第四步：创建 CloudBase SDK 初始化模块

创建 `lib/cloudbase.ts` 文件，使用动态导入避免 SSR 问题：

```typescript
'use client'

let cloudbase: any = null
let app: any = null
let authInstance: any = null
let dbInstance: any = null

if (typeof window !== 'undefined') {
  const initCloudBase = async () => {
    const module = await import('@cloudbase/js-sdk')
    cloudbase = module.default
    
    app = cloudbase.init({
      env: 'tencent-cloud-2gka9a6pb69d0000',
      region: 'ap-shanghai',
      accessKey: 'your-publishable-key',
      auth: { detectSessionInUrl: true }
    })
    
    authInstance = app.auth
    dbInstance = app.database()
  }
  
  initCloudBase()
}

export const getAuth = () => authInstance
export const getDb = () => dbInstance
export const getApp = () => app
```

---

### 第五步：创建短信登录页面

创建 `app/page.tsx`，实现：
- 短信验证码发送和验证
- 用户登录状态管理
- 数据库查询测试
- 云存储临时链接测试

---

### 第六步：修复构建错误

#### 问题 1：CSS @import 顺序错误

**错误信息**: `@import rules must precede all rules aside from @charset and @layer statements`

**解决方案**: 调整 CSS 文件中 `@import` 的顺序，将 Google Fonts 的 import 放在最前面：

```css
@import url('https://fonts.googleapis.com/css2?family=...');
@import "tailwindcss";
```

#### 问题 2：缺少 Node.js 依赖

**错误信息**: `Module not found: Can't resolve '@cloudbase/signature-nodejs'`

**解决方案**: 安装缺失的依赖：

```bash
npm install @cloudbase/signature-nodejs
npm install jsonwebtoken
npm install ws
```

#### 问题 3：CloudBase SDK SSR 问题

**错误信息**: `@cloudbase/js-sdk` 在服务端渲染时加载了 Node.js 适配器，导致模块找不到错误。

**解决方案**: 
1. 使用动态导入 `import('@cloudbase/js-sdk')` 而不是静态导入
2. 使用 `'use client'` 标记客户端组件
3. 使用 `useRef` 而非 `useState` 保存 `verifyFunction`（因为函数无法被序列化）

---

### 第七步：测试验证

1. **短信登录**: ✅ 手机收到验证码，登录成功
2. **数据库查询**: ✅ 成功查询 `bili-video-spider-data` 集合
3. **云存储**: ✅ 成功获取图片临时访问链接

---

## 遇到的问题汇总

| 序号 | 问题描述 | 解决方案 |
|-----|---------|---------|
| 1 | CSS @import 顺序错误导致构建失败 | 将 Google Fonts import 移到最前面 |
| 2 | 缺少 @cloudbase/signature-nodejs | 安装依赖包 |
| 3 | 缺少 jsonwebtoken | 安装依赖包 |
| 4 | 缺少 ws | 安装依赖包 |
| 5 | CloudBase SDK SSR 加载 Node.js 适配器 | 使用动态导入和 'use client' |
| 6 | verifyFunction 无法序列化到 state | 使用 useRef 替代 useState |

---

## 最终成果

1. ✅ CloudBase MCP 配置完成
2. ✅ 短信登录功能实现
3. ✅ 云数据库查询测试通过
4. ✅ 云存储临时链接获取测试通过
5. ✅ 完整的项目文档

---

## 相关文档

- [CLOUDBASE_INTEGRATION.md](./CLOUDBASE_INTEGRATION.md) - CloudBase 集成功能说明文档
