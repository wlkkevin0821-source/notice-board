# 消息公告中心（纯静态 · 国内服务器直连版）

这是一个零外部依赖的纯静态消息公布网页，**不引用任何海外字体、统计脚本或第三方 CDN**，可直接部署到中国大陆任意服务器或对象存储。

## 文件说明

- `index.html`：主页面（底部预留了 ICP 备案号位置）
- `styles.css`：自适应样式（支持电脑/手机端与系统深色模式）
- `app.js`：分类筛选、中文输入法友好的实时搜索、弹窗详情、单条公告直达链接
- `announcements.json`：**公告数据文件**，平时发布或修改消息只需改这个文件
- `nginx.conf`：Nginx 部署参考配置

## 如何发布新消息

打开 `announcements.json`，在 `announcements` 数组最前面新增一条对象即可：

```json
{
  "id": "notice-20261228-01",
  "title": "你的新公告标题",
  "category": "重要通知",
  "date": "2026-12-28",
  "pinned": true,
  "author": "发布部门",
  "summary": "列表页展示的一句话摘要",
  "content": [
    "第一段正文内容。",
    "第二段正文内容。"
  ]
}
```

可用分类：`重要通知`、`系统维护`、`更新动态`、`活动公告`。

## 本地预览

在项目目录下运行任意静态服务器即可预览（例如 Python）：

```bash
python3 -m http.server 8080
```

然后浏览器访问 `http://localhost:8080`。

## 部署到国内服务器

### 方案 A：阿里云 ECS / 腾讯云轻量服务器（原生 Nginx 或宝塔面板）

1. 将 `index.html`、`styles.css`、`app.js`、`announcements.json` 四个文件上传到服务器目录（如 `/var/www/notice-board`）。
2. 参考 `nginx.conf` 配置站点，将 `server_name` 改为你的已备案域名，重载 Nginx（`nginx -s reload`）。
3. 建议在宝塔面板或云厂商免费申请 SSL 证书并开启 HTTPS。

### 方案 B：阿里云 OSS / 腾讯云 COS 静态网站托管（最省心、成本极低）

1. 在国内地域创建存储桶（Bucket），开启「静态网站托管」，默认首页设为 `index.html`。
2. 上传上述 4 个文件（注意给 `announcements.json` 设置 `Cache-Control: no-cache` 以便更新立即生效）。
3. 绑定已备案的自定义域名并配置 HTTPS。

## 上线前别忘了

打开 `index.html` 底部，将 `京ICP备XXXXXXXX号-1` 替换为你自己的备案号。
