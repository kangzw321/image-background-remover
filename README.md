# Image Background Remover

在线图片背景去除工具 - MVP 版本

## 技术栈

- 前端：HTML + 原生 JS
- 后端：Cloudflare Workers
- API：Remove.bg

## 快速开始

### 1. 配置 Remove.bg API Key

在 `worker.js` 中替换 `YOUR_REMOVE_BG_API_KEY`

### 2. 部署到 Cloudflare Workers

```bash
wrangler deploy worker.js
```

### 3. 打开 index.html 使用

将 `worker.js` 部署后的 URL 填入前端代码中。

## 免费额度

- Cloudflare Workers：100K 请求/天
- Remove.bg：50张/月

## License

MIT