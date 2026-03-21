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
                {{ showPassword ? '👁️' : '👁️🗨️' }}
              </button>
            </div>
            <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
          </div>

          <div class="options">
            <label class="checkbox-label">
              <input type="checkbox" v-model="rememberMe" />
              <span>记住我</span>
            </label>
            <a href="#" class="forgot-password" @click.prevent="showForgotPasswordModal = true"
              >忘记密码?</a
            >
          </div>

          <button type="submit" class="login-button" :disabled="loading">
            <span v-if="!loading">登录</span>
            <span v-else class="loading-spinner">登录中...</span>
          </button>

          <div class="divider">
            <span>或</span>
          </div>

          <div class="social-login">
            <button type="button" class="social-btn google" @click="handleSocialLogin('google')">
              <span>Google</span>
            </button>
            <button type="button" class="social-btn github" @click="handleSocialLogin('github')">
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

    <!-- 忘记密码模态框 -->
    <div v-if="showForgotPasswordModal" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h2>重置密码</h2>
          <button class="close-modal" @click="showForgotPasswordModal = false">×</button>
        </div>
        <div class="modal-content">
          <p>请输入您的邮箱地址，我们将发送重置密码的链接</p>
          <div class="input-group">
            <label for="forgot-email">邮箱</label>
            <input
              id="forgot-email"
              v-model="forgotEmail"
              type="email"
              placeholder="请输入邮箱地址"
              class="modal-input"
            />
          </div>
          <div class="modal-actions">
            <button class="modal-cancel" @click="showForgotPasswordModal = false">取消</button>
            <button class="modal-confirm" @click="handleResetPassword">发送重置链接</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// 表单数据
const formData = ref({
  email: '',
  password: '',
})

// 状态
const loading = ref(false)
const showPassword = ref(false)
const rememberMe = ref(false)
const showForgotPasswordModal = ref(false)
const forgotEmail = ref('')

// 错误信息
const errors = ref({
  email: '',
  password: '',
})

// 邮箱验证
const validateEmail = () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!formData.value.email.trim()) {
    errors.value.email = '邮箱不能为空'
  } else if (!emailRegex.test(formData.value.email)) {
    errors.value.email = '请输入有效的邮箱地址'
  } else {
    errors.value.email = ''
  }
}

// 密码验证
const validatePassword = () => {
  if (!formData.value.password.trim()) {
    errors.value.password = '密码不能为空'
  } else if (formData.value.password.length < 6) {
    errors.value.password = '密码至少需要6位字符'
  } else {
    errors.value.password = ''
  }
}

// 表单提交
const handleSubmit = async () => {
  // 验证表单
  validateEmail()
  validatePassword()

  if (errors.value.email || errors.value.password) {
    return
  }

  loading.value = true

  try {
    const result = await authStore.loginAction(formData.value.email, formData.value.password)

    if (result.success) {
      const redirect = (router.currentRoute.value.query.redirect as string) || '/knowledge'
      router.push(redirect)
    } else {
      errors.value.password = result.message || '登录失败，请检查账号密码'
    }
  } catch (error) {
    errors.value.password = '登录失败，请稍后再试'
    console.error('Login error:', error)
  } finally {
    loading.value = false
  }
}

// 社交登录
const handleSocialLogin = (provider: string) => {
  // 实际项目中需要实现社交登录逻辑
  console.log(`Social login with ${provider}`)
  // 在实际项目中，这里应该调用社交登录API
}

// 处理忘记密码
const handleResetPassword = async () => {
  // 实际项目中需要实现重置密码逻辑
  console.log('Sending reset link to:', forgotEmail.value)
  // 模拟发送重置链接
  alert('重置链接已发送到您的邮箱！')
  showForgotPasswordModal.value = false
}

// 从URL获取初始数据
onMounted(() => {
  // 如果已登录，直接跳转到目标页或首页
  if (authStore.isUserAuthenticated.value) {
    const redirect = (router.currentRoute.value.query.redirect as string) || '/knowledge'
    router.replace(redirect)
    return
  }

  const email = new URLSearchParams(window.location.search).get('email')
  if (email) formData.value.email = email
})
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

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  font-size: 1.5rem;
  color: #1f2937;
}

.close-modal {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
}

.modal-content {
  padding: 1.5rem;
}

.modal-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.modal-cancel {
  padding: 0.75rem 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
}

.modal-confirm {
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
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

  .snake-game-container {
    display: none;
  }

  .login-page {
    padding: 0.5rem;
  }
}
</style>
