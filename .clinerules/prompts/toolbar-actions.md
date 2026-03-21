# 指令：/toolbar-actions

为列表页生成工具栏操作区。

## 默认要求

1. 工具栏必须使用 `#toolbarActions` 插槽
2. 按钮位置保持与当前后台项目一致
3. 自动生成按钮对应方法
4. 按钮命名必须符合业务语义

## 常见按钮

- 新增
- 上传
- 导出
- 批量审批
- 批量删除
- 批量关闭

## 方法命名建议

- `handleAdd`
- `handleUpload`
- `handleExport`
- `handleBatchApprove`
- `handleBatchDelete`
- `handleBatchClose`

## 输出要求

输出：

1. `toolbarActions` 插槽代码
2. `script setup` 中对应方法代码
