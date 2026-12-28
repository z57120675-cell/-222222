# 月白自习室 · V21 开发副本

此仓库是 V21 源码快照，供独立修改；原版另行私密备份。保留 680 道主练习、14 道回测变式、134 个知识点与课件。未包含个人答题进度、线上数据库、密钥或线上账号数据。源码中原先预置的个人聊天作答和知识点历史已移除。原站 ID 和域名已改为占位符，防止此副本连接原站。

## 本地运行

需 Node.js 22.13+（API 测试使用 node:sqlite）。
```sh
node build.mjs
npm run build
npm run validate
npm run dev
```
本地打开终端显示的地址。课件路径为 /courseware。不要将生成文件当作主要编辑入口；修改根目录 JS/CSS、courseware 或 worker/progress.mjs 后重新生成。

## 验证

```sh
node api.test.mjs
node v21.test.mjs
```
旧版回归测试若引用历史 git commit，需要原项目历史；此仓库只导入 V21 快照，不包含旧版本历史。独立上线时须自行设置新项目 ID、域名、认证及 D1 绑定。禁止使用原站凭据。云同步依赖可信认证网关，不能直接作为公开的无认证 Worker 发布。

第三方资源的许可证见 assets 目录。
