# 指令：/list-page

生成一个知识库后台系统中的复杂查询列表页。

## 默认要求

1. 必须使用 `CommonPages`
2. 自动生成查询区
3. 自动生成工具栏
4. 自动生成表格列
5. 自动生成分页逻辑
6. 自动生成以下状态：
   - `queryForm`
   - `tableData`
   - `total`
   - `loading`
   - `currentPage`
   - `pageSize`
7. 自动实现以下方法：
   - `fetchList`
   - `handleSearch`
   - `handleReset`
   - `handleCurrentChange`
   - `handleSizeChange`

## 查询区要求

- 查询字段较多时自动采用多列布局
- 查询字段统一绑定 `queryForm`
- 若存在时间范围，自动拆分为语义化时间字段
- 查询按钮区默认生成：
  - 查询
  - 重置

## 表格要求

- 使用 `el-table-column`
- 最后一列为操作列
- 状态字段优先使用 `el-tag`
- 时间字段优先格式化显示
- 金额、编号、类型、状态等字段命名保持语义清晰

## 工具栏要求

根据业务自动生成常见按钮，如：

- 新增
- 导出
- 批量操作
- 上传

## 输出要求

输出完整 `.vue` 页面代码，不要只输出片段。
