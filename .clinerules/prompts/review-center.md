# 指令：/review-center

生成知识库系统中的“文档审核中心”模块。

## 模块目标

新增一个用于审核知识库文档的后台模块，供管理员或审核人员使用。

## 需要生成的文件

1. `src/views/review-center/index.vue`
2. `src/views/review-center/detail.vue`
3. `src/views/review-center/components/ReviewDialog.vue`
4. `src/views/review-center/components/BatchReviewDialog.vue`
5. `src/api/review-center.ts`
6. `src/types/review-center.ts`

## 列表页要求

- 使用 `CommonPages`
- 包含查询区、工具栏、表格、分页
- 支持多选
- 支持批量通过 / 批量驳回 / 导出
- 查询字段包括：
  - 文档标题
  - 文档编号
  - 提交人
  - 所属分类
  - 标签
  - 审核状态
  - 可见性
  - 提交时间范围
  - 更新时间范围

## 表格字段

- 选择框
- 文档编号
- 文档标题
- 所属分类
- 标签
- 可见性
- 提交人
- 审核状态
- 提交时间
- 更新时间
- 当前版本号
- 操作列

## 操作列

- 详情
- 预览
- 审核
- 更多

## 详情页要求

展示：

- 基本信息
- 文档摘要
- 审核信息
- 附件信息
- 操作区

## 审核弹窗要求

字段：

- 审核结果
- 审核意见

规则：

- 选择驳回时，审核意见必填
- 成功后刷新列表

## 技术要求

- Vue3 + TypeScript + script setup
- Element Plus
- 先用 mock 数据完成页面和交互
- 保留真实接口调用结构

## 输出要求

按文件拆分输出完整代码，不要只给思路。
