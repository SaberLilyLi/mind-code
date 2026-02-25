<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-form">
        <div class="logo-section">
          <div class="logo">🧠</div>
          <h1>欢迎回来</h1>
          <p>登录您的 MindCore 账户</p>
        </div>

        <form @submit.prevent="handleSubmit" class="form">
          <div class="input-group">
            <label for="email">邮箱</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              placeholder="请输入邮箱地址"
              :class="{ error: errors.email }"
              @blur="validateEmail"
            />
            <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
          </div>

          <div class="input-group">
            <label for="password">密码</label>
            <div class="password-input-wrapper">
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="请输入密码"
                :class="{ error: errors.password }"
                @blur="validatePassword"
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
          </div>

          <div class="options">
            <label class="checkbox-label">
              <input type="checkbox" v-model="rememberMe" />
              <span>记住我</span>
            </label>
            <a href="#" class="forgot-password">忘记密码?</a>
          </div>

          <button type="submit" class="login-button" :disabled="loading">
            <span v-if="!loading">登录</span>
            <span v-else class="loading-spinner">登录中...</span>
          </button>

          <div class="divider">
            <span>或</span>
          </div>

          <div class="social-login">
            <button type="button" class="social-btn google">
              <span>Google</span>
            </button>
            <button type="button" class="social-btn github">
              <span>GitHub</span>
            </button>
          </div>

          <div class="signup-link">
            <p>还没有账户? <router-link to="/register">立即注册</router-link></p>
          </div>
        </form>
      </div>

      <div class="login-image">
        <div class="image-placeholder">
          <div class="brain-icon">🧠</div>
          <p>连接您的知识网络</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// 表单数据
const formData = reactive({
  email: '',
  password: '',
})

// 状态
const loading = ref(false)
const showPassword = ref(false)
const rememberMe = ref(false)

// 错误信息
const errors = reactive({
  email: '',
  password: '',
})

// 邮箱验证
const validateEmail = () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!formData.email.trim()) {
    errors.email = '邮箱不能为空'
  } else if (!emailRegex.test(formData.email)) {
    errors.email = '请输入有效的邮箱地址'
  } else {
    errors.email = ''
  }
}

// 密码验证
const validatePassword = () => {
  if (!formData.password.trim()) {
    errors.password = '密码不能为空'
  } else if (formData.password.length < 6) {
    errors.password = '密码至少需要6位字符'
  } else {
    errors.password = ''
  }
}

// 表单提交
const handleSubmit = async () => {
  // 验证表单
  validateEmail()
  validatePassword()

  if (errors.email || errors.password) {
    return
  }

  loading.value = true

  try {
    const result = await authStore.login(formData.email, formData.password)

    if (result.success) {
      // 获取重定向路径
      const redirect = new URLSearchParams(window.location.search).get('redirect') || '/knowledge'
      router.push(redirect)
    } else {
      errors.password = result.message || '登录失败，请检查账号密码'
    }
  } catch (error) {
    errors.password = '登录失败，请稍后再试'
    console.error('Login error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.login-container {
  display: flex;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  max-width: 900px;
  width: 100%;
}

.login-form {
  flex: 1;
  padding: 3rem;
  min-width: 400px;
}

.login-image {
  flex: 1;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.image-placeholder {
  text-align: center;
  color: white;
}

.brain-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.logo-section {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #3b82f6;
}

.logo-section h1 {
  color: #1f2937;
  margin-bottom: 0.5rem;
  font-size: 1.8rem;
}

.logo-section p {
  color: #6b7280;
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

.input-group input.error {
  border-color: #ef4444;
}

.password-input-wrapper {
  position: relative;
}

.toggle-password {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.25rem;
}

.options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.checkbox-label input {
  width: 16px;
  height: 16px;
}

.forgot-password {
  color: #3b82f6;
  text-decoration: none;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-button {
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

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e5e7eb;
}

.divider span {
  padding: 0 1rem;
}

.social-login {
  display: flex;
  gap: 1rem;
}

.social-btn {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: border-color 0.2s;
}

.social-btn:hover {
  border-color: #3b82f6;
}

.social-btn.google {
  color: #db4437;
}

.social-btn.github {
  color: #333;
}

.signup-link {
  text-align: center;
  margin-top: 1rem;
}

.signup-link a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.signup-link a:hover {
  text-decoration: underline;
}

.error-message {
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.loading-spinner {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-form {
    min-width: auto;
    padding: 2rem;
  }

  .login-image {
    display: none;
  }

  .login-page {
    padding: 0.5rem;
  }
}
</style>
