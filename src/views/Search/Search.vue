<template>
  <div class="search-page">
    <div class="search-hero">
      <h1 class="search-title">智能搜索</h1>
      <p class="search-desc">语义检索与智能问答，快速定位知识库内容</p>

      <div class="search-box-wrapper">
        <el-autocomplete
          v-model="query"
          :fetch-suggestions="fetchSuggestions"
          placeholder="输入关键词或自然语言问题..."
          class="search-input"
          clearable
          @keyup.enter="runSearch"
          @select="onSelectSuggestion"
        >
          <template #default="{ item }">
            <span class="suggestion-item">
              <el-icon v-if="item.type === 'document'"><Document /></el-icon>
              <el-icon v-else-if="item.type === 'tag'"><CollectionTag /></el-icon>
              <el-icon v-else><Search /></el-icon>
              {{ item.text }}
            </span>
          </template>
        </el-autocomplete>
        <el-button type="primary" :loading="searching" @click="runSearch" class="search-btn">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
      </div>
    </div>

    <div class="search-tabs">
      <el-radio-group v-model="activeTab" size="default">
        <el-radio-button value="results">搜索结果</el-radio-button>
        <el-radio-button value="qa">智能问答</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 搜索结果 -->
    <div v-show="activeTab === 'results'" class="results-section">
      <div v-if="searchDone && searchResults.length === 0" class="empty-hint">
        未找到相关文档。可尝试其他关键词或使用「智能问答」。
      </div>
      <div v-else class="result-list">
        <div
          v-for="doc in searchResults"
          :key="doc._id"
          class="result-card"
          @click="openDocument(doc)"
        >
          <h3 class="result-title">{{ doc.title }}</h3>
          <p class="result-snippet" v-html="getSnippet(doc)"></p>
          <div class="result-meta">
            <el-tag v-for="tag in (doc.tags || []).slice(0, 3)" :key="tag" size="small" type="info">
              {{ tag }}
            </el-tag>
            <span class="result-date">{{ formatDate(doc.updated_at) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 智能问答 -->
    <div v-show="activeTab === 'qa'" class="qa-section">
      <div class="qa-input-row">
        <el-input
          v-model="question"
          type="textarea"
          :rows="2"
          placeholder="输入问题，将基于知识库生成答案..."
          @keyup.ctrl.enter="submitQuestion"
        />
        <el-button type="primary" :loading="asking" @click="submitQuestion" class="qa-submit">
          提问
        </el-button>
      </div>
      <div v-if="answer" class="qa-answer">
        <h4>答案</h4>
        <div class="answer-content">{{ answer }}</div>
        <div v-if="answerSources.length" class="answer-sources">
          <h4>参考来源</h4>
          <ul>
            <li v-for="(s, i) in answerSources" :key="i">
              <a href="javascript:;" @click="openDocumentById(s.document_id)">{{ s.title }}</a>
              <span v-if="s.snippet" class="snippet">— {{ s.snippet }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Document, CollectionTag } from '@element-plus/icons-vue'
import { semanticSearch, getSearchSuggestions, askQuestion } from '@/api/search'
import { getDocuments } from '@/api/document'
import { getTags } from '@/api/tag'
import type { SearchResultItem, SearchSuggestion } from '@/api/types/api'
import { marked } from 'marked'

const router = useRouter()
const query = ref('')
const question = ref('')
const activeTab = ref<'results' | 'qa'>('results')
const searching = ref(false)
const asking = ref(false)
const searchDone = ref(false)
const searchResults = ref<SearchResultItem[]>([])
const answer = ref('')
const answerSources = ref<{ document_id: string; title: string; snippet?: string }[]>([])

// 本地文档/标签用于建议与搜索回退
const localDocs = ref<SearchResultItem[]>([])
const localTags = ref<{ name: string }[]>([])

function loadLocalData() {
  getDocuments({ limit: 500 })
    .then((r) => { localDocs.value = r.documents as SearchResultItem[] })
    .catch(() => {})
  getTags()
    .then((r) => { localTags.value = r.tags.map((t) => ({ name: t.name })) })
    .catch(() => {})
}

loadLocalData()

function fetchSuggestions(
  q: string,
  cb: (items: { value: string; text: string; type: string; id?: string }[]) => void
) {
  if (!q || !q.trim()) {
    cb([])
    return
  }
  getSearchSuggestions(q.trim())
    .then((suggestions) => {
      cb(
        suggestions.map((s) => ({
          value: s.text,
          text: s.text,
          type: s.type,
          id: s.id,
        }))
      )
    })
    .catch(() => {
      // 回退：本地建议
      const lower = q.trim().toLowerCase()
      const fromDocs = localDocs.value
        .filter((d) => d.title.toLowerCase().includes(lower))
        .slice(0, 5)
        .map((d) => ({ value: d.title, text: d.title, type: 'document', id: d._id }))
      const fromTags = localTags.value
        .filter((t) => t.name.toLowerCase().includes(lower))
        .slice(0, 3)
        .map((t) => ({ value: t.name, text: t.name, type: 'tag' }))
      cb([...fromDocs, ...fromTags])
    })
}

function onSelectSuggestion(item: { value: string; text: string }) {
  query.value = item.value
  runSearch()
}

function runSearch() {
  const q = query.value?.trim()
  if (!q) {
    searchResults.value = []
    searchDone.value = true
    return
  }
  searching.value = true
  searchDone.value = false
  semanticSearch({ q, limit: 20 })
    .then((res) => {
      searchResults.value = res.results || []
      searchDone.value = true
    })
    .catch(() => {
      // 回退：本地关键词过滤
      const lower = q.toLowerCase()
      searchResults.value = localDocs.value.filter(
        (d) =>
          d.title.toLowerCase().includes(lower) ||
          (d.content && d.content.toLowerCase().includes(lower)) ||
          (d.tags && d.tags.some((t) => t.toLowerCase().includes(lower)))
      ) as SearchResultItem[]
      searchDone.value = true
    })
    .finally(() => {
      searching.value = false
    })
}

function getSnippet(doc: SearchResultItem, maxLen = 160) {
  const raw = doc.highlight?.content || doc.highlight?.title || doc.content || doc.title || ''
  const text = typeof raw === 'string' ? raw.replace(/<[^>]+>/g, '') : String(raw)
  return text.length <= maxLen ? text : text.slice(0, maxLen) + '...'
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function openDocument(doc: SearchResultItem) {
  router.push({ name: 'KnowledgeBase', query: { openId: doc._id } })
}

function openDocumentById(id: string) {
  router.push({ name: 'KnowledgeBase', query: { openId: id } })
}

function submitQuestion() {
  const q = question.value?.trim()
  if (!q) return
  asking.value = true
  answer.value = ''
  answerSources.value = []
  askQuestion({ question: q })
    .then((res) => {
      answer.value = res.answer
      answerSources.value = (res.sources || []).map((s) => ({
        document_id: s.document_id,
        title: s.title,
        snippet: s.snippet,
      }))
    })
    .catch(() => {
      ElMessage.error('问答服务暂不可用，请确保后端已配置 RAG 接口')
      answer.value = '当前无法获取答案，请检查网络或后端 /search/ask 接口。'
    })
    .finally(() => {
      asking.value = false
    })
}
</script>

<style scoped>
.search-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.search-hero {
  text-align: center;
  margin-bottom: 32px;
}

.search-title {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}

.search-desc {
  color: var(--vt-c-text-light-2);
  margin-bottom: 24px;
}

.search-box-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
  max-width: 560px;
  margin: 0 auto;
}

.search-input {
  flex: 1;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 8px;
}

.search-btn {
  flex-shrink: 0;
}

.search-tabs {
  margin-bottom: 24px;
}

.results-section,
.qa-section {
  min-height: 200px;
}

.empty-hint {
  text-align: center;
  color: var(--vt-c-text-light-2);
  padding: 48px 16px;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.result-card:hover {
  background: var(--color-background-mute);
  border-color: var(--color-border-hover);
}

.result-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.result-snippet {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: var(--vt-c-text-light-2);
  line-height: 1.5;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.result-date {
  font-size: 12px;
  color: var(--vt-c-text-light-2);
  margin-left: auto;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qa-input-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 24px;
}

.qa-input-row .el-input {
  flex: 1;
}

.qa-submit {
  flex-shrink: 0;
}

.qa-answer {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 20px;
}

.qa-answer h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: var(--vt-c-text-light-2);
}

.answer-content {
  white-space: pre-wrap;
  line-height: 1.6;
  margin-bottom: 20px;
}

.answer-sources ul {
  margin: 0;
  padding-left: 20px;
}

.answer-sources li {
  margin-bottom: 8px;
}

.answer-sources .snippet {
  font-size: 12px;
  color: var(--vt-c-text-light-2);
}
</style>
