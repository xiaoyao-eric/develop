# 识图能力

你的底层模型不具备原生识图能力。遇到图片时，**不要用 Read 工具**，改用 vision.js：

```
node vision.js "<图片路径>" "用中文描述这张图片"
```

## 触发场景

- 用户分享图片路径（本地或网络 URL）
- 消息中出现 "Saved attachments:" 并列出图片
- 用户要求分析、描述、识别图片内容

## 配置好之后

用户直接发图片，自动识图，无需手动打命令。

# 数据库

本项目数据库仅使用 **MySQL**，不得使用 SQLite、PostgreSQL 等其他数据库。

# GitHub 连通性检查规则

涉及 GitHub 的操作（clone、push、pull、API 调用等），必须先检查连通性：

```
curl -s -o /dev/null -w "%{http_code}" --connect-timeout 5 https://github.com && echo " - OK" || echo " - FAILED"
```

- 如果返回 `200 - OK`，连通，则继续执行后续操作。
- 如果不是 200，**立即停止任务**，无需尝试其他方法（如换镜像、代理等）。已在全局记录。2026-07-21 部署 open-design 时已验证此规则。

# Open Design 设计规则

所有设计相关操作（页面设计、UI 生成、可视化等）必须通过 **Open Design** 完成。设计工具调用路径：

1. 创建项目：`mcp__open-design__create_project`
2. 生成设计：`mcp__open-design__start_run`（使用 `frontend-design` 或 `ui-ux-pro-max` 技能）
3. 轮询结果：`mcp__open-design__get_run`
4. 获取产物：`mcp__open-design__get_artifact` / `mcp__open-design__list_files`
5. 保存到项目：复制产物到 `server/templates/` 对应文件

不得绕过 Open Design 直接手写设计代码（样式调整等小改动除外）。
