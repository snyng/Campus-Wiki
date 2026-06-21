# 校内开源知识库 (Campus Wiki)

这是一个前后端分离的校园资料共享与讨论社区小程序。

## 技术栈
- **前端**：微信小程序原生开发 + Vant Weapp 组件库
- **后端**：Node.js + Express
- **数据库**：SQLite3

## 如何运行本项目

### 1. 启动后端
1. 进入后端目录：`cd campus-wiki-backend`
2. 安装依赖：`npm install`
3. 启动服务：`node server.js`
4. 后端将运行在 `http://localhost:3000`

### 2. 启动前端
1. 打开“微信开发者工具”，选择“导入项目”。
2. 选择 `campus-wiki-frontend` 目录。
3. 如果报错找不到 Vant，请点击菜单栏的 **工具 -> 构建 npm**。
4. 确保右上角“详情 -> 本地设置”中勾选了“不校验合法域名、web-view（业务域名）、TLS版本以及HTTPS证书”。
