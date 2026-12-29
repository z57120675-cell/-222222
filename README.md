# 月白自习室 · V26 独立开发副本

由已脱敏的 V21 开发版更新至 V26。保留 680 道主练习、14 道回测变式、134 个知识点；新增数学限时小卷、六科主观题、复习工作台、卡壳诊断室及 16 套课件（148 页、64 道随堂题）。没有真实学习历史、生产数据库、API 密钥、生产站 ID 或生产站登录配置。正式站不与此仓库自动同步。

## 本地运行

Node.js 22.13+（API 测试使用 node:sqlite）。
```sh
node build.mjs
npm run build
npm run validate
npm run dev
```
访问终端中的本地地址；入口 /courseware、/exams、/written、/review、/diagnosis。生成文件 worker/index.js 与 dist/ 不提交，修改根目录源码、模块或 worker/progress.mjs 后重新构建。

## 验证
```sh
node api.test.mjs
node offline.test.mjs
node v26.test.mjs
node public-smoke.test.mjs
```
V26 测试使用脱敏 V21 内容哈希核对旧课件及关键源码，其他历史回归脚本保留供参考；涉及原站 Git 历史的断言不适用于独立副本。上线必须配置独立项目 ID、域名、可信认证网关及 D1 绑定，不得使用正式站凭据或连接其数据库。题库答案为客户端训练用途，非保密考试系统。

第三方资源许可证见 assets 目录。开发以独立分支及小步提交为主；更改经评审后才考虑合并正式站。
