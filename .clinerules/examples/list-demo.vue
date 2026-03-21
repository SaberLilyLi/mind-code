<template>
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
    <template #query>
      <el-form :model="queryForm" label-width="88px">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-form-item label="文档标题">
              <el-input v-model="queryForm.title" placeholder="请输入文档标题" clearable />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="文档编号">
              <el-input v-model="queryForm.docCode" placeholder="请输入文档编号" clearable />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="所属分类">
              <el-select
                v-model="queryForm.categoryId"
                placeholder="请选择所属分类"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="审核状态">
              <el-select
                v-model="queryForm.reviewStatus"
                placeholder="请选择审核状态"
                clearable
                style="width: 100%"
              >
                <el-option label="待审核" value="pending" />
                <el-option label="审核通过" value="approved" />
                <el-option label="已驳回" value="rejected" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col v-show="showMoreQuery" :span="6">
            <el-form-item label="提交人">
              <el-input v-model="queryForm.submitter" placeholder="请输入提交人" clearable />
            </el-form-item>
          </el-col>

          <el-col v-show="showMoreQuery" :span="6">
            <el-form-item label="可见性">
              <el-select
                v-model="queryForm.visibility"
                placeholder="请选择可见性"
                clearable
                style="width: 100%"
              >
                <el-option label="公开" value="public" />
                <el-option label="私有" value="private" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col v-show="showMoreQuery" :span="6">
            <el-form-item label="提交时间">
              <el-date-picker
                v-model="queryForm.submitTimeRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col v-show="showMoreQuery" :span="6">
            <el-form-item label="更新时间">
              <el-date-picker
                v-model="queryForm.updateTimeRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </template>

    <template #queryActions>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
      <el-button link type="primary" @click="toggleMoreQuery">
        {{ showMoreQuery ? '收起' : '展开' }}
      </el-button>
    </template>

    <template #toolbarActions>
      <el-button type="primary" @click="handleAdd">新增</el-button>
      <el-button @click="handleExport">导出</el-button>
      <el-button :disabled="selectedIds.length === 0" @click="handleBatchApprove">
        批量通过
      </el-button>
    </template>

    <el-table
      :data="tableData"
      v-loading="loading"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="56" align="center" />
      <el-table-column prop="docCode" label="文档编号" min-width="140" />
      <el-table-column prop="title" label="文档标题" min-width="220" />
      <el-table-column prop="categoryName" label="所属分类" min-width="140" />
      <el-table-column label="标签" min-width="180">
        <template #default="{ row }">
          <el-space wrap>
            <el-tag v-for="tag in row.tags" :key="tag" size="small" type="info">
              {{ tag }}
            </el-tag>
          </el-space>
        </template>
      </el-table-column>
      <el-table-column label="可见性" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.visibility === 'public' ? 'success' : 'warning'">
            {{ row.visibility === 'public' ? '公开' : '私有' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="submitter" label="提交人" min-width="120" />
      <el-table-column label="审核状态" min-width="120">
        <template #default="{ row }">
          <el-tag :type="getReviewStatusTagType(row.reviewStatus)">
            {{ getReviewStatusText(row.reviewStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="submitTime" label="提交时间" min-width="180" />
      <el-table-column prop="updateTime" label="更新时间" min-width="180" />
      <el-table-column label="操作" fixed="right" min-width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
          <el-button link type="primary" @click="handlePreview(row)">预览</el-button>
          <el-button link type="primary" @click="handleReview(row)">审核</el-button>
        </template>
      </el-table-column>
    </el-table>
  </CommonPages>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import CommonPages from '@/components/CommonPages/index.vue'

type ReviewStatus = 'pending' | 'approved' | 'rejected'
type VisibilityType = 'public' | 'private'

interface QueryForm {
  title: string
  docCode: string
  categoryId: string
  reviewStatus: ReviewStatus | ''
  submitter: string
  visibility: VisibilityType | ''
  submitTimeRange: string[]
  updateTimeRange: string[]
}

interface OptionItem {
  label: string
  value: string
}

interface DocItem {
  id: number
  docCode: string
  title: string
  categoryName: string
  tags: string[]
  visibility: VisibilityType
  submitter: string
  reviewStatus: ReviewStatus
  submitTime: string
  updateTime: string
}

const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const showMoreQuery = ref(false)

const tableData = ref<DocItem[]>([])
const selectedRows = ref<DocItem[]>([])
const selectedIds = ref<number[]>([])

const categoryOptions = ref<OptionItem[]>([
  { label: '产品文档', value: 'product' },
  { label: '技术方案', value: 'tech' },
  { label: '操作手册', value: 'manual' },
])

const queryForm = reactive<QueryForm>({
  title: '',
  docCode: '',
  categoryId: '',
  reviewStatus: '',
  submitter: '',
  visibility: '',
  submitTimeRange: [],
  updateTimeRange: [],
})

const buildParams = () => {
  const params: Record<string, unknown> = {
    pageNum: currentPage.value,
    pageSize: pageSize.value,
    title: queryForm.title,
    docCode: queryForm.docCode,
    categoryId: queryForm.categoryId,
    reviewStatus: queryForm.reviewStatus,
    submitter: queryForm.submitter,
    visibility: queryForm.visibility,
  }

  if (queryForm.submitTimeRange.length === 2) {
    params.submitStartTime = queryForm.submitTimeRange[0]
    params.submitEndTime = queryForm.submitTimeRange[1]
  }

  if (queryForm.updateTimeRange.length === 2) {
    params.updateStartTime = queryForm.updateTimeRange[0]
    params.updateEndTime = queryForm.updateTimeRange[1]
  }

  Object.keys(params).forEach((key) => {
    const value = params[key]
    if (
      value === '' ||
      value === undefined ||
      value === null ||
      (Array.isArray(value) && value.length === 0)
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
    console.log('fetchList params =>', params)

    const mockList: DocItem[] = [
      {
        id: 1,
        docCode: 'DOC-2026001',
        title: '知识库接入规范说明',
        categoryName: '技术方案',
        tags: ['接入规范', '后端'],
        visibility: 'public',
        submitter: '张三',
        reviewStatus: 'pending',
        submitTime: '2026-03-10 10:20:00',
        updateTime: '2026-03-18 14:30:00',
      },
      {
        id: 2,
        docCode: 'DOC-2026002',
        title: '文档审核流程操作手册',
        categoryName: '操作手册',
        tags: ['审核流程', '规范'],
        visibility: 'private',
        submitter: '李四',
        reviewStatus: 'approved',
        submitTime: '2026-03-09 09:00:00',
        updateTime: '2026-03-17 11:45:00',
      },
      {
        id: 3,
        docCode: 'DOC-2026003',
        title: '搜索系统字段定义',
        categoryName: '产品文档',
        tags: ['搜索', '字段'],
        visibility: 'public',
        submitter: '王五',
        reviewStatus: 'rejected',
        submitTime: '2026-03-08 16:10:00',
        updateTime: '2026-03-16 08:40:00',
      },
    ]

    tableData.value = mockList
    total.value = 3
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchList()
}

const handleReset = () => {
  queryForm.title = ''
  queryForm.docCode = ''
  queryForm.categoryId = ''
  queryForm.reviewStatus = ''
  queryForm.submitter = ''
  queryForm.visibility = ''
  queryForm.submitTimeRange = []
  queryForm.updateTimeRange = []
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

const handleSelectionChange = (rows: DocItem[]) => {
  selectedRows.value = rows
  selectedIds.value = rows.map((item) => item.id)
}

const toggleMoreQuery = () => {
  showMoreQuery.value = !showMoreQuery.value
}

const handleAdd = () => {
  console.log('handleAdd')
}

const handleExport = () => {
  console.log('handleExport')
}

const handleBatchApprove = () => {
  console.log('handleBatchApprove =>', selectedIds.value)
}

const handleDetail = (row: DocItem) => {
  console.log('handleDetail =>', row)
}

const handlePreview = (row: DocItem) => {
  console.log('handlePreview =>', row)
}

const handleReview = (row: DocItem) => {
  console.log('handleReview =>', row)
}

const getReviewStatusText = (status: ReviewStatus) => {
  const map: Record<ReviewStatus, string> = {
    pending: '待审核',
    approved: '审核通过',
    rejected: '已驳回',
  }
  return map[status]
}

const getReviewStatusTagType = (status: ReviewStatus) => {
  const map: Record<ReviewStatus, '' | 'success' | 'danger' | 'warning'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
  }
  return map[status]
}

onMounted(() => {
  fetchList()
})
</script>
