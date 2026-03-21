# CommonPages 组件使用规范（复杂查询列表页）

本文件用于约束 AI 在生成后台列表页时，必须统一使用 `CommonPages` 组件，并遵循标准结构与开发规范。

---

## 一、组件定位

`CommonPages` 是项目中用于构建 **复杂查询列表页** 的基础容器组件。

适用于：

- 查询字段较多（8~16个）的页面
- 上方查询区 + 中间工具栏 + 下方表格 + 分页
- 支持批量操作、导出、审批等后台功能

---

## 二、页面标准结构（必须遵守）

```vue
<CommonPages
  v-model:currentPage="currentPage"
  v-model:pageSize="pageSize"
  :total="total"
  :loading="loading"
  @search="handleSearch"
  @reset="handleReset"
  @current-change="handleCurrentChange"
  @size-change="handleSizeChange"
>
  <!-- 查询区 -->
  <template #query>
  </template>

  <!-- 查询按钮 -->
  <template #queryActions>
  </template>

  <!-- 表格区域（默认插槽） -->
  
  <!-- 工具栏 -->
  <template #toolbarActions>
  </template>
</CommonPages>
```
