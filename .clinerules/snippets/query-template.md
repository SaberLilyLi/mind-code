# 查询区模板

```vue
<template #query>
  <el-form :model="queryForm" label-width="88px">
    <el-row :gutter="16">
      <el-col :span="6">
        <el-form-item label="关键字">
          <el-input v-model="queryForm.keyword" placeholder="请输入关键字" clearable />
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="请选择状态" clearable>
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="done" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="6">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="queryForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
```

---

# 13. `.clinerules/snippets/table-template.md`

````md
# 表格模板

```vue
<el-table :data="tableData" v-loading="loading">
  <el-table-column prop="code" label="编号" min-width="140" />
  <el-table-column prop="name" label="名称" min-width="180" />
  <el-table-column prop="type" label="类型" min-width="120" />
  <el-table-column prop="status" label="状态" min-width="120">
    <template #default="{ row }">
      <el-tag>{{ row.status }}</el-tag>
    </template>
  </el-table-column>
  <el-table-column prop="updateTime" label="更新时间" min-width="180" />
  <el-table-column label="操作" fixed="right" min-width="180">
    <template #default="{ row }">
      <el-button link type="primary">详情</el-button>
      <el-button link type="primary">编辑</el-button>
      <el-button link type="danger">删除</el-button>
    </template>
  </el-table-column>
</el-table>
```
````

---

# 14. `.clinerules/snippets/script-template.md`

````md
# 列表逻辑模板

```ts
import { reactive, ref, onMounted } from 'vue'

const loading = ref(false)
const tableData = ref<any[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)

const queryForm = reactive({
  keyword: '',
  status: '',
  dateRange: [],
})

const buildParams = () => {
  const params: Record<string, any> = {
    pageNum: currentPage.value,
    pageSize: pageSize.value,
    keyword: queryForm.keyword,
    status: queryForm.status,
  }

  if (queryForm.dateRange?.length === 2) {
    params.startTime = queryForm.dateRange[0]
    params.endTime = queryForm.dateRange[1]
  }

  Object.keys(params).forEach((key) => {
    if (
      params[key] === '' ||
      params[key] === undefined ||
      params[key] === null ||
      (Array.isArray(params[key]) && params[key].length === 0)
    ) {
      delete params[key]
    }
  })

  return params
}

const fetchList = async () => {
  loading.value = true
  try {
    const params = buildParams()
    console.log('fetch list params =>', params)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchList()
}

const handleReset = () => {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.dateRange = []
  currentPage.value = 1
  fetchList()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  fetchList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchList()
}

onMounted(() => {
  fetchList()
})
```
````

---

## 你现在怎么用

把这些文件都建好后，在 Cline 里这样写就行：

```txt
/review-center
请严格按照 .clinerules 中的规则和模板生成代码
```
