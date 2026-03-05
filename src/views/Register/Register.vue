<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-form">
        <div class="logo-section">
          <div class="logo">🧠</div>
          <h1>创建新账户</h1>
          <p>加入 MindCore，开始您的知识管理之旅</p>
        </div>

        <form @submit.prevent="handleSubmit" class="form">
          <div class="input-group">
            <label for="username">用户名</label>
            <input
              id="username"
              v-model="formData.username"
              type="text"
              placeholder="请输入用户名 (4-20个字符)"
              :class="{ error: errors.username }"
              @blur="validateUsername"
            />
            <span v-if="errors.username" class="error-message">{{ errors.username }}</span>
          </div>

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
                placeholder="请输入密码 (至少6位)"
                :class="{ error: errors.password }"
                @blur="validatePassword"
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                {{ showPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
          </div>

          <div class="input-group">
            <label for="confirmPassword">确认密码</label>
            <div class="password-input-wrapper">
              <input
                id="confirmPassword"
                v-model="formData.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="请再次输入密码"
                :class="{ error: errors.confirmPassword }"
                @blur="validateConfirmPassword"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                {{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}
              </button>
            </div>
            <span v-if="errors.confirmPassword" class="error-message">{{
              errors.confirmPassword
            }}</span>
          </div>

          <div class="terms">
            <label class="checkbox-label">
              <input type="checkbox" v-model="agreeTerms" required />
              <span
                >我已阅读并同意 <a href="#" class="terms-link">服务条款</a> 和
                <a href="#" class="terms-link">隐私政策</a></span
              >
            </label>
          </div>

          <button type="submit" class="register-button" :disabled="loading">
            <span v-if="!loading">注册</span>
            <span v-else class="loading-spinner">注册中...</span>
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

          <div class="login-link">
            <p>已有账户? <router-link to="/login">立即登录</router-link></p>
          </div>
        </form>
      </div>

      <div class="register-image">
        <div class="image-placeholder">
          <div class="brain-icon">🧠</div>
          <p>构建您的知识生态系统</p>
        </div>

        <div class="input-group">
          <label for="avatar">头像（可选）</label>
          <div class="avatar-upload">
            <input
              id="avatar"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              @change="onAvatarChange"
            />
            <p class="avatar-hint">支持 JPG / PNG / WebP，大小不超过 2MB</p>
          </div>
          <span v-if="errors.avatar" class="error-message">{{ errors.avatar }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// 表单数据
const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  avatarFile: null as File | null,
})

// 状态
const loading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const agreeTerms = ref(false)

// 错误信息
const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  avatar: '',
  terms: '', // 添加 terms 字段用于同意条款的验证
})

const MAX_AVATAR_SIZE = 2 * 1024 * 1024 // 2MB
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

const onAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  errors.avatar = ''
  formData.avatarFile = null

  if (!file) return

  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    errors.avatar = '仅支持 JPG / PNG / WebP 格式的图片'
    target.value = ''
    return
  }

  if (file.size > MAX_AVATAR_SIZE) {
    errors.avatar = '图片大小不能超过 2MB'
    target.value = ''
    return
  }

  formData.avatarFile = file
}

// 用户名验证
const validateUsername = () => {
  if (!formData.username.trim()) {
    errors.username = '用户名不能为空'
  } else if (formData.username.length < 4 || formData.username.length > 20) {
    errors.username = '用户名长度需在4-20个字符之间'
  } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
    errors.username = '用户名只能包含字母、数字和下划线'
  } else {
    errors.username = ''
  }
}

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

// 确认密码验证
const validateConfirmPassword = () => {
  if (!formData.confirmPassword.trim()) {
    errors.confirmPassword = '请确认密码'
  } else if (formData.confirmPassword !== formData.password) {
    errors.confirmPassword = '两次输入的密码不一致'
  } else {
    errors.confirmPassword = ''
  }
}

// 表单提交
const handleSubmit = async () => {
  // 验证表单
  validateUsername()
  validateEmail()
  validatePassword()
  validateConfirmPassword()

  if (errors.username || errors.email || errors.password || errors.confirmPassword) {
    return
  }

  if (!agreeTerms.value) {
    errors.terms = '请同意服务条款和隐私政策'
    return
  }

  loading.value = true

  try {
    // 调用注册API
    const result = await authStore.registerAction(
      formData.username,
      formData.email,
      formData.password,
      formData.avatarFile,
    )

    if (result.success) {
      // 注册成功，重定向到登录页或主页
      router.push('/login')
    } else {
      errors.email = result.message || '注册失败，请检查信息'
    }
  } catch (error) {
    errors.email = '注册失败，请稍后再试'
    console.error('Register error:', error)
  } finally {
    loading.value = false
  }
}

// 社交登录
const handleSocialLogin = (provider: string) => {
  // 实际项目中需要实现社交注册逻辑
  console.log(`Social registration with ${provider}`)
  // 在实际项目中，这里应该调用社交注册API
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.register-container {
  display: flex;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  max-width: 900px;
  width: 100%;
}

.register-form {
  flex: 1;
  padding: 3rem;
  min-width: 400px;
}

.register-image {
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

.avatar-upload input[type='file'] {
  font-size: 0.9rem;
}

.avatar-hint {
  margin-top: 4px;
  font-size: 0.8rem;
  color: #6b7280;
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

.terms {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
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

.terms-link {
  color: #3b82f6;
  text-decoration: none;
}

.terms-link:hover {
  text-decoration: underline;
}

.register-button {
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

.register-button:disabled {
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

.login-link {
  text-align: center;
  margin-top: 1.5rem;
}

.login-link a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.login-link a:hover {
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
  .register-container {
    flex-direction: column;
  }

  .register-form {
    min-width: auto;
    padding: 2rem;
  }

  .register-image {
    display: none;
  }

  .register-page {
    padding: 0.5rem;
  }
}
</style>
