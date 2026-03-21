# Cline Rules 使用说明

本目录用于统一约束 Cline 在当前项目中的代码生成行为。

## 目标

1. 让 Cline 理解当前项目是知识库后台系统
2. 让 Cline 按照 CommonPages 组件规范生成复杂查询列表页
3. 提供可复用的 Prompt 模板
4. 支持通过类似 `/list-page`、`/review-center` 的指令快速触发生成

## 使用建议

当你在 Cline 中提需求时，优先这样写：

- `/list-page 生成资产工单列表页`
- `/detail-page 生成文档详情页`
- `/review-center 生成文档审核中心模块`
- `/clone-page 基于现有列表页生成新的标签审核列表页`

如果 Cline 没有自动理解指令，可以补一句：

请严格遵循 `.clinerules` 目录下的规则和模板执行。

## 规则文件说明

- `base.md`：全局开发规则
- `business-context.md`：业务背景说明
- `common-pages-rules.md`：复杂列表页组件规范
- `commands.md`：命令式触发约定

## 模板文件说明

- `prompts/complex-list-page.md`：复杂列表页模板
- `prompts/clone-list-page.md`：页面克隆模板
- `prompts/batch-action-page.md`：批量操作模板
- `prompts/toolbar-actions.md`：工具栏模板
- `prompts/detail-page.md`：详情页模板
- `prompts/review-center.md`：文档审核中心模块模板

## 代码片段说明

- `snippets/query-template.md`：查询区模板
- `snippets/table-template.md`：表格模板
- `snippets/script-template.md`：标准逻辑模板
