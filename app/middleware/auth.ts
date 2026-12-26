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
  if (path.startsWith('/kaprodi') && current.role !== 'ADMIN' && !current.isKaprodi) {
    return navigateTo(homePath.value)
  }
  if (path.startsWith('/dosen') && current.role !== 'DOSEN' && current.role !== 'ADMIN') {
    return navigateTo(homePath.value)
  }
  if (path.startsWith('/mahasiswa') && current.role !== 'MAHASISWA') {
    return navigateTo(homePath.value)
  }
})
