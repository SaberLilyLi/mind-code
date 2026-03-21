import { Store } from 'pinia'

declare module '@/stores/auth' {
  import { AuthState } from './types'

  const useAuthStore: Store<'auth', AuthState>
  export default useAuthStore
}

declare module './types' {
  interface AuthState {
    user: any | null
    token: string | null
    loading: boolean
    error: string | null
    isUserAuthenticated: boolean
    getCurrentUserStore: any | null
    loginAction: (email: string, password: string) => Promise<{ success: boolean; message?: string }>
    logoutAction: () => Promise<void>
    registerAction: (
      username: string,
      email: string,
      password: string,
      avatarFile?: File | null
    ) => Promise<{ success: boolean; message?: string }>
    resetError: () => void
  }
}
