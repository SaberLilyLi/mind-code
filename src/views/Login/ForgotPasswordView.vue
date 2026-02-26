<template>
  <div class="forgot-password-page">
    <div class="container">
      <div class="card">
        <h1>重置密码</h1>
        <p>请输入您的邮箱地址，我们将发送重置密码的链接</p>

        <form @submit.prevent="handleSubmit" class="form">
          <div class="input-group">
            <label for="email">邮箱</label>
            <input id="email" v-model="email" type="email" placeholder="请输入邮箱地址" required />
          </div>

          <button type="submit" class="submit-button" :disabled="loading">
            <span v-if="!loading">发送重置链接</span>
            <span v-else>发送中...</span>
          </button>

          <div class="back-link">
            <router-link to="/login">返回登录</router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { resetPassword } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const email = ref('')
const loading = ref(false)

const handleSubmit = async () => {
  if (!email.value) {
    alert('请输入邮箱地址')
    return
  }

  loading.value = true

  try {
    await resetPassword(email.value)
    alert('重置链接已发送到您的邮箱！')
    router.push('/login')
  } catch (error) {
    alert('发送重置链接失败，请稍后再试')
    console.error('Reset password error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.forgot-password-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 2.5rem;
  width: 100%;
  max-width: 450px;
}

.card h1 {
  color: #1f2937;
  font-size: 1.8rem;
  margin-bottom: 1rem;
}

.card p {
  color: #6b7280;
  margin-bottom: 2rem;
  font-size: 1rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-group label {
  font-weight: 500;
  color: #374151;
  font-size: 0.9rem;
}

.input-group input {
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.input-group input:focus {
  outline: none;
  border-color: #3b82f6;
}

.submit-button {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.back-link {
  text-align: center;
  margin-top: 1.5rem;
}

.back-link a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.back-link a:hover {
  text-decoration: underline;
}
</style>
