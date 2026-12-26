import type { AuthUserProfile } from '#shared/types'

export function useCurrentUser() {
  const user = useState<AuthUserProfile | null>('thesisflow-user', () => null)

  async function refresh() {
    const res = await $fetch<{ user: AuthUserProfile | null }>('/api/auth/me')
    user.value = res.user
    return res.user
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  const homePath = computed(() => {
    if (!user.value) return '/login'
    if (user.value.role === 'ADMIN') return '/admin'
    if (user.value.isProgramHead) return '/program-head'
    if (user.value.role === 'LECTURER') return '/lecturer'
    return '/student'
  })

  return { user, refresh, logout, homePath }
}
