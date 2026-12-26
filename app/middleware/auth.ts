import { useCurrentUser } from '~/composables/useCurrentUser'

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, refresh, homePath } = useCurrentUser()
  if (!user.value) {
    await refresh()
  }

  const current = user.value
  if (!current) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }

  const path = to.path
  if (path.startsWith('/admin') && current.role !== 'ADMIN') {
    return navigateTo(homePath.value)
  }
  if (path.startsWith('/program-head') && current.role !== 'ADMIN' && !current.isProgramHead) {
    return navigateTo(homePath.value)
  }
  if (path.startsWith('/lecturer') && current.role !== 'LECTURER' && current.role !== 'ADMIN') {
    return navigateTo(homePath.value)
  }
  if (path.startsWith('/student') && current.role !== 'STUDENT') {
    return navigateTo(homePath.value)
  }
})
