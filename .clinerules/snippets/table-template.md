<el-table-column prop="name" label="名称" />
<el-table-column prop="status" label="状态" />
<el-table-column label="操作">
  <template #default="scope">
    <el-button type="text">详情</el-button>
  </template>
</el-table-column>
