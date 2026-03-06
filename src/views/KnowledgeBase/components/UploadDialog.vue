<template>
  <div class="upload-dialog">
    <!-- 拖放区域 -->
    <div
      class="drop-zone"
      :class="{ 'drag-over': dragOver }"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
      @click="triggerFileInput"
    >
      <div class="drop-content">
        <el-icon class="upload-icon"><Upload /></el-icon>
        <p class="drop-text">拖放文件到这里或点击上传</p>
        <p class="file-types">支持格式：Markdown、PDF、Word、Text 等</p>
        <input
          ref="fileInputRef"
          type="file"
          accept=".md,.markdown,.txt,.pdf,.doc,.docx"
          @change="handleFileSelect"
          style="display: none"
        />
      </div>
    </div>

    <!-- 上传进度 -->
    <div v-if="uploading" class="upload-progress">
      <el-progress
        :percentage="uploadProgress"
        :status="uploadStatus"
        :text-inside="true"
        :stroke-width="20"
      />
      <p>{{ uploadMessage }}</p>
    </div>

    <!-- 上传的文件列表 -->
    <div v-if="selectedFiles.length > 0" class="file-list">
      <h3>待上传文件</h3>
      <el-table :data="selectedFiles" style="width: 100%">
        <el-table-column prop="name" label="文件名" />
        <el-table-column prop="size" label="大小">
          <template #default="scope">
            {{ formatFileSize(scope.row.size) }}
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" />
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" type="danger" @click="removeFile(scope.$index)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 文档元数据编辑 -->
      <div class="metadata-section">
        <h4>文档信息</h4>
        <el-form :model="documentMetadata" label-width="80px">
          <el-form-item label="标题">
            <el-input v-model="documentMetadata.title" placeholder="请输入文档标题" />
          </el-form-item>
          <el-form-item label="标签">
            <el-select
              v-model="documentMetadata.tags"
              multiple
              filterable
              allow-create
              placeholder="请选择或创建标签"
              style="width: 100%"
            >
              <el-option
                v-for="tag in availableTags"
                :key="tag._id"
                :label="tag.name"
                :value="tag.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="分类">
            <el-select
              v-model="documentMetadata.category"
              placeholder="请选择分类"
              style="width: 100%"
            >
              <el-option
                v-for="cat in availableCategories"
                :key="cat._id"
                :label="cat.name"
                :value="cat.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="描述">
            <el-input
              v-model="documentMetadata.description"
              type="textarea"
              :rows="3"
              placeholder="请输入文件描述或备注"
            />
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="dialog-footer" v-if="selectedFiles.length > 0">
      <el-button @click="$emit('close')">取消</el-button>
      <el-button type="primary" @click="startUpload" :loading="uploading">开始上传</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Upload } from '@element-plus/icons-vue'
import { getTags } from '@/api/tag'
import { getCategories } from '@/api/category'
import { createDocument } from '@/api/document'

// 定义 emits
const emit = defineEmits(['close', 'upload-complete'])

// 引用
const fileInputRef = ref<HTMLInputElement>()

// 状态变量
const dragOver = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadStatus = ref<'' | 'success' | 'warning' | 'exception'>('')
const uploadMessage = ref('')
const selectedFiles = ref<File[]>([])
const availableTags = ref([])
const availableCategories = ref([])

// 文档元数据
const documentMetadata = ref({
  title: '',
  tags: [] as string[],
  category: '',
  description: '',
})

const resetForm = () => {
  selectedFiles.value = []
  documentMetadata.value = {
    title: '',
    tags: [],
    category: '',
    description: '',
  }
  uploadProgress.value = 0
  uploadStatus.value = ''
  uploadMessage.value = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

// 方法
const triggerFileInput = () => {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  dragOver.value = true
}

const handleDragLeave = () => {
  dragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  dragOver.value = false

  if (e.dataTransfer?.files) {
    processFiles(e.dataTransfer.files)
  }
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files) {
    processFiles(target.files)
  }
}

const processFiles = (files: FileList) => {
  if (!files.length) return
  const file = files[0]
  selectedFiles.value = [file]
  // 重置并设置默认标题
  documentMetadata.value.title = file.name.replace(/\.[^/.]+$/, '') // 去掉扩展名
}

const removeFile = (index: number) => {
  selectedFiles.value.splice(index, 1)
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const startUpload = async () => {
  if (selectedFiles.value.length === 0) {
    ElMessage.warning('请至少选择一个文件')
    return
  }

  uploading.value = true
  uploadProgress.value = 0

  try {
    const file = selectedFiles.value[0]
    uploadMessage.value = `正在上传: ${file.name}`

    // 模拟上传进度
    for (let j = 0; j <= 100; j += 10) {
      await new Promise((resolve) => setTimeout(resolve, 50))
      uploadProgress.value = j
    }

    // 读取文件内容
    const content = await readFileAsText(file)

    // 创建文档
    await createDocument({
      title: documentMetadata.value.title || file.name,
      content,
      content_type: file.type || getFileTypeFromExtension(file.name),
      tags: documentMetadata.value.tags,
      category: documentMetadata.value.category,
      description: documentMetadata.value.description,
    })

    uploadStatus.value = 'success'
    uploadMessage.value = '上传完成!'

    // 清空并通知父组件上传完成
    setTimeout(() => {
      resetForm()
      emit('upload-complete')
    }, 800)
  } catch (error) {
    console.error('上传失败:', error)
    uploadStatus.value = 'exception'
    uploadMessage.value = '上传失败，请重试'
    ElMessage.error('上传失败')
  } finally {
    uploading.value = false
  }
}

const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

const getFileTypeFromExtension = (fileName: string): string => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  const typeMap: Record<string, string> = {
    md: 'text/markdown',
    markdown: 'text/markdown',
    txt: 'text/plain',
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }
  return typeMap[ext || ''] || 'application/octet-stream'
}

// 加载标签和分类
const loadTagsAndCategories = async () => {
  try {
    const [tagsRes, categoriesRes] = await Promise.all([getTags(), getCategories()])

    availableTags.value = tagsRes.tags
    availableCategories.value = categoriesRes.categories
  } catch (error) {
    console.error('加载标签和分类失败:', error)
    ElMessage.error('加载标签和分类失败')
  }
}

onMounted(() => {
  loadTagsAndCategories()
})
</script>

<style scoped>
.upload-dialog {
  padding: 20px;
}

.drop-zone {
  border: 2px dashed #c0ccda;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #fbfdff;
}

.drop-zone.drag-over {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.upload-icon {
  font-size: 48px;
  color: #c0ccda;
  margin-bottom: 16px;
}

.drop-text {
  font-size: 16px;
  color: #606266;
  margin: 0 0 8px 0;
}

.file-types {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.upload-progress {
  margin: 20px 0;
}

.file-list {
  margin: 20px 0;
}

.metadata-section {
  margin-top: 20px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
