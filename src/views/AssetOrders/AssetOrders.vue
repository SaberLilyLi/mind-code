<template>
  <div class="asset-orders-view">
    <CommonPages
      class="asset-orders-page"
      title="资产工单中心"
      list-title="工单列表"
      :loading="loading"
      :data="tableData"
      border
      :header-cell-style="{ background: 'var(--el-fill-color-light)' }"
      row-key="_id"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 50, 100]"
      :query-form-props="{ model: queryForm }"
      :query-model="queryForm"
      :query-items="queryItems"
      :query-remote-method="onRemoteSearch"
      :table-columns="tableColumns"
      :query-max-cols-per-row="6"
      :query-expanded-rows="3"
      :query-collapsed-rows="1"
      :query-collapsible="true"
      query-title=""
      @search="onSearch"
      @reset="onReset"
      @current-change="fetchList"
      @size-change="onPageSizeChange"
      @row-action="onTableRowAction"
    >
      <template #toolbarActions>
        <el-button @click="exportCsv">导出</el-button>
        <el-button type="primary" @click="batchApprove">批量审批</el-button>
      </template>
    </CommonPages>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import CommonPages from '@/components/CommonPages.vue';
import type { CommonPageQueryItem, CommonPageSelectOption } from '@/components/CommonPages.vue';
import type { CommonTableColumn } from '@/components/CommonTable.vue';
import {
  pageAssetOrders,
  getAssetOrderOptions,
  type AssetOrderPageQuery,
  type AssetOrderRecord,
} from '@/api/assetOrder';

const queryItems: CommonPageQueryItem[] = [
  { field: 'keyword', label: '关键字', type: 'input', placeholder: '工单号/项目/申请人' },
  { field: 'order_no', label: '工单号', type: 'input', placeholder: '输入工单号' },
  { field: 'external_no', label: '外部单号', type: 'input', placeholder: '输入外部单号' },
  { field: 'project_code', label: '项目编码', type: 'input', placeholder: '输入项目编码' },
  { field: 'applicant_name', label: '申请人', type: 'input', placeholder: '输入申请人姓名' },
  { field: 'applicant_phone', label: '申请人手机号', type: 'input', placeholder: '输入手机号' },
  { field: 'approver_name', label: '审批人', type: 'input', placeholder: '输入审批人姓名' },
  { field: 'department', label: '部门', type: 'input', placeholder: '输入部门名称' },
  { field: 'supplier_name', label: '供应商', type: 'input', placeholder: '输入供应商名称' },
  { field: 'contract_no', label: '合同号', type: 'input', placeholder: '输入合同号' },
  { field: 'serial_no', label: '序列号', type: 'input', placeholder: '输入序列号' },
  { field: 'asset_tag', label: '资产标签', type: 'input', placeholder: '输入资产标签' },
  { field: 'model_no', label: '型号', type: 'input', placeholder: '输入型号' },
  { field: 'batch_no', label: '批次号', type: 'input', placeholder: '输入批次号' },
  { field: 'status', label: '状态', type: 'select', placeholder: '选择状态', remote: true, options: [] },
  { field: 'priority', label: '优先级', type: 'select', placeholder: '选择优先级', remote: true, options: [] },
  { field: 'order_type', label: '工单类型', type: 'select', placeholder: '选择工单类型', remote: true, options: [] },
  { field: 'payment_status', label: '付款状态', type: 'select', placeholder: '选择付款状态', remote: true, options: [] },
  { field: 'risk_level', label: '风险等级', type: 'select', placeholder: '选择风险等级', remote: true, options: [] },
  { field: 'city', label: '城市', type: 'select', placeholder: '选择城市', remote: true, options: [] },
  { field: 'line_of_business', label: '业务线', type: 'select', placeholder: '选择业务线', remote: true, options: [] },
  { field: 'category', label: '资产分类', type: 'select', placeholder: '选择资产分类', remote: true, options: [] },
  { field: 'channel', label: '渠道来源', type: 'select', placeholder: '选择渠道', remote: true, options: [] },
  { field: 'owner_name', label: '负责人', type: 'select', placeholder: '选择负责人', remote: true, options: [] },
  { field: 'booking_date_range', label: '预约时间段', type: 'daterange', placeholder: '选择日期范围' },
  { field: 'created_at_range', label: '创建日期范围', type: 'daterange', placeholder: '选择日期范围' },
  { field: 'updated_at_range', label: '更新日期范围', type: 'daterange', placeholder: '选择日期范围' },
];

const tableColumns: CommonTableColumn[] = [
  { prop: 'order_no', label: '工单号', minWidth: 180, fixed: 'left' },
  { prop: 'external_no', label: '外部单号', minWidth: 150 },
  { prop: 'order_type', label: '工单类型', width: 120 },
  { prop: 'status', label: '状态', width: 120 },
  { prop: 'priority', label: '优先级', width: 100 },
  { prop: 'project_code', label: '项目编码', width: 140 },
  { prop: 'applicant_name', label: '申请人', width: 120 },
  { prop: 'department', label: '部门', width: 130 },
  { prop: 'supplier_name', label: '供应商', minWidth: 160 },
  { prop: 'city', label: '城市', width: 120 },
  { prop: 'warehouse_code', label: '仓库编码', width: 140 },
  { prop: 'amount', label: '金额', width: 110 },
  { prop: 'currency', label: '币种', width: 90 },
  { prop: 'created_at', label: '创建时间', width: 170 },
  { prop: 'updated_at', label: '更新时间', width: 170 },
  { prop: 'expect_arrival_time', label: '期望到货', width: 170 },
  { prop: 'accept_datetime', label: '验收时间', width: 170 },
  { prop: 'owner_name', label: '负责人', width: 120 },
  { prop: 'risk_level', label: '风险等级', width: 110 },
  {
    key: 'actions',
    label: '操作',
    fixed: 'right',
    width: 140,
    actions: [
      { key: 'detail', label: '详情', type: 'primary' },
      { key: 'close', label: '关闭', type: 'danger' },
    ],
  },
];

const queryForm = reactive<AssetOrderPageQuery>({
  keyword: '',
  order_no: '',
  external_no: '',
  project_code: '',
  applicant_name: '',
  applicant_phone: '',
  approver_name: '',
  department: '',
  supplier_name: '',
  contract_no: '',
  serial_no: '',
  asset_tag: '',
  model_no: '',
  batch_no: '',
  status: [],
  priority: [],
  order_type: [],
  payment_status: [],
  risk_level: [],
  city: [],
  line_of_business: [],
  category: [],
  channel: [],
  owner_name: [],
  booking_date_range: undefined,
  created_at_range: undefined,
  updated_at_range: undefined,
});

const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(20);
const total = ref(0);
const tableData = ref<AssetOrderRecord[]>([]);
const useMockData = ref(false);

const fallbackRemoteOptions: Record<string, CommonPageSelectOption[]> = {
  status: [
    { label: '待审批', value: 'pending' },
    { label: '执行中', value: 'processing' },
    { label: '已完成', value: 'done' },
  ],
  priority: [
    { label: '高', value: 'high' },
    { label: '中', value: 'medium' },
    { label: '低', value: 'low' },
  ],
};

const buildMockRows = (count: number): AssetOrderRecord[] =>
  Array.from({ length: count }).map((_, idx) => {
    const id = `${Date.now()}-${idx}`;
    const orderTypes = ['采购', '维修', '调拨'];
    const statuses = ['待审批', '执行中', '已完成'];
    const priorities = ['高', '中', '低'];
    const departments = ['研发部', '运营部', '财务部'];
    const cities = ['北京', '上海', '深圳'];
    const risks = ['低', '中', '高'];
    return {
      _id: id,
      order_no: `AO-${100000 + idx}`,
      external_no: `EXT-${200000 + idx}`,
      order_type: orderTypes[idx % 3] ?? '采购',
      status: statuses[idx % 3] ?? '待审批',
      priority: priorities[idx % 3] ?? '中',
      project_code: `PRJ-${900 + idx}`,
      applicant_name: `申请人${idx + 1}`,
      department: departments[idx % 3] ?? '研发部',
      supplier_name: `供应商${(idx % 8) + 1}`,
      city: cities[idx % 3] ?? '北京',
      warehouse_code: `WH-${(idx % 5) + 1}`,
      amount: 800 + idx * 13,
      currency: 'CNY',
      created_at: '2026-03-21 10:00:00',
      updated_at: '2026-03-21 11:20:00',
      expect_arrival_time: '2026-03-25 18:00:00',
      accept_datetime: idx % 2 ? '2026-03-26 09:12:00' : '',
      owner_name: `负责人${(idx % 6) + 1}`,
      risk_level: risks[idx % 3] ?? '中',
    };
  });

const fetchList = async () => {
  loading.value = true;
  try {
    if (useMockData.value) {
      const rows = buildMockRows(pageSize.value);
      tableData.value = rows;
      total.value = 256;
      return;
    }
    const res = await pageAssetOrders({
      page: currentPage.value,
      size: pageSize.value,
      query: { ...queryForm },
    });
    tableData.value = res.records;
    total.value = res.total;
  } catch (error) {
    useMockData.value = true;
    const rows = buildMockRows(pageSize.value);
    tableData.value = rows;
    total.value = 256;
    ElMessage.warning('后端接口未就绪，当前使用本地模拟数据展示页面结构');
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const onRemoteSearch = async (field: string, keyword: string): Promise<CommonPageSelectOption[]> => {
  try {
    if (useMockData.value) {
      const source = fallbackRemoteOptions[field] || [];
      return source.filter((item) => item.label.includes(keyword));
    }
    return await getAssetOrderOptions(field, keyword || '');
  } catch (error) {
    console.error(error);
    return (fallbackRemoteOptions[field] || []).filter((item) => item.label.includes(keyword));
  }
};

const onSearch = () => {
  currentPage.value = 1;
  fetchList();
};

const onReset = () => {
  Object.keys(queryForm).forEach((k) => {
    const key = k as keyof AssetOrderPageQuery;
    const value = queryForm[key];
    if (Array.isArray(value)) (queryForm[key] as unknown[]) = [];
    else if (typeof value === 'string') (queryForm[key] as string) = '';
    else queryForm[key] = null as never;
  });
  currentPage.value = 1;
  fetchList();
};

const onPageSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  fetchList();
};

const exportCsv = () => {
  ElMessage.success('已触发导出任务（示例）');
};

const batchApprove = () => {
  ElMessage.success('已触发批量审批（示例）');
};

const viewDetail = (id: string) => {
  ElMessage.info(`查看详情：${id}`);
};

const closeOrder = (id: string) => {
  ElMessage.warning(`关闭工单：${id}`);
};

const onTableRowAction = (actionKey: string, row: Record<string, unknown>) => {
  const id = String(row._id || '');
  if (!id) return;
  if (actionKey === 'detail') {
    viewDetail(id);
    return;
  }
  if (actionKey === 'close') {
    closeOrder(id);
  }
};

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.asset-orders-view {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.asset-orders-page {
  flex: 1 1 auto;
  min-height: 0;
}

</style>
