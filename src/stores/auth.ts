import { defineStore, } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string | null>(null)
  const user = ref<{ id: string; name: string; email: string } | null>(null)
  const isAuthenticated = computed(() => !!token.value)

  // 操作
  const login = async (email: string, password: string) => {
    try {
      // 模拟 API 调用
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      if (!response.ok) throw new Error('登录失败')

      const data = await response.json()
      token.value = data.token
      user.value = data.user

      return { success: true }
    } catch (error) {
      console.error('登录错误:', error)
      return { success: false, message: (error as Error).message }
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
  }

  const setToken = (newToken: string) => {
    token.value = newToken
  }

  // 持久化
  const $reset = () => {
    token.value = null
    user.value = null
  }

  return {
    // 状态
    token,
    user,
    isAuthenticated,
    // 操作
    login,
    logout,
    setToken,
    $reset
  }
})
